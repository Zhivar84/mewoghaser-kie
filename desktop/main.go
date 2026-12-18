package main

import (
	"bytes"
	"crypto/ed25519"
	"crypto/rand"
	"crypto/subtle"
	"embed"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"golang.org/x/crypto/ssh"
)

//go:embed assets/index.html assets/panel.js assets/device.js assets/panel.css assets/font.woff2 assets/icon.svg assets/Vazirmatn-LICENSE.txt assets/Go-LICENSE.txt
var assets embed.FS

type device struct {
	Seed                 []byte
	Address, Fingerprint string
}
type message struct {
	Method string          `json:"method"`
	Route  string          `json:"route"`
	Body   json.RawMessage `json:"body,omitempty"`
}
type result struct {
	Status int
	Body   json.RawMessage
}
type panel struct {
	mu                sync.Mutex
	device            device
	file, host, token string
	done              chan struct{}
	last              time.Time
	send              func(device, message) (result, error)
}

func remote(d device, m message) (result, error) {
	var res result
	signer, err := ssh.NewSignerFromKey(ed25519.NewKeyFromSeed(d.Seed))
	if err != nil {
		return res, err
	}
	cfg := &ssh.ClientConfig{User: "mewo-panel", HostKeyAlgorithms: []string{ssh.KeyAlgoED25519}, Auth: []ssh.AuthMethod{ssh.PublicKeys(signer)}, HostKeyCallback: func(_ string, _ net.Addr, p ssh.PublicKey) error {
		if ssh.FingerprintSHA256(p) != d.Fingerprint {
			return errors.New("host key mismatch")
		}
		return nil
	}}
	conn, err := net.DialTimeout("tcp", d.Address, 8*time.Second)
	if err != nil {
		return res, err
	}
	defer conn.Close()
	conn.SetDeadline(time.Now().Add(20 * time.Second))
	c, ch, req, err := ssh.NewClientConn(conn, d.Address, cfg)
	if err != nil {
		return res, err
	}
	client := ssh.NewClient(c, ch, req)
	defer client.Close()
	session, err := client.NewSession()
	if err != nil {
		return res, err
	}
	defer session.Close()
	payload, err := json.Marshal(m)
	if err != nil || len(payload) > 8192 {
		return res, errors.New("bad payload")
	}
	session.Stdin = bytes.NewReader(payload)
	data, err := session.Output("panel")
	if err != nil {
		return res, err
	}
	err = json.Unmarshal(data, &res)
	if err != nil || res.Status < 200 || res.Status > 599 {
		return result{}, errors.New("bad response")
	}
	return res, nil
}
func (p *panel) save(d device) error {
	raw, err := json.Marshal(d)
	if err != nil {
		return err
	}
	sealed, err := protect(raw)
	if err != nil {
		return err
	}
	if err = os.WriteFile(p.file+".new", sealed, 0600); err != nil {
		return err
	}
	return os.Rename(p.file+".new", p.file)
}
func (p *panel) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Referrer-Policy", "no-referrer")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'")
	if r.Host != p.host || (r.Method != "GET" && r.Header.Get("Origin") != "http://"+p.host) {
		w.WriteHeader(403)
		return
	}
	if r.Method == "GET" && !strings.HasPrefix(r.URL.Path, "/panel/") {
		name := r.URL.Path
		if name == "/" {
			name = "/index.html"
		}
		data, err := assets.ReadFile("assets" + name)
		if err != nil {
			w.WriteHeader(404)
			return
		}
		http.ServeContent(w, r, name, time.Time{}, bytes.NewReader(data))
		return
	}
	if subtle.ConstantTimeCompare([]byte(r.Header.Get("Authorization")), []byte("Bearer "+p.token)) != 1 {
		w.WriteHeader(401)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	r.Body = http.MaxBytesReader(w, r.Body, 4096)
	p.mu.Lock()
	p.last = time.Now()
	d := p.device
	p.mu.Unlock()
	switch r.URL.Path {
	case "/panel/close":
		if r.Method != "POST" {
			w.WriteHeader(405)
			return
		}
		select {
		case p.done <- struct{}{}:
		default:
		}
		w.Write([]byte("{}"))
		return
	case "/panel/device":
		if r.Method != "GET" {
			w.WriteHeader(405)
			return
		}
		pub, _ := ssh.NewPublicKey(ed25519.NewKeyFromSeed(d.Seed).Public())
		json.NewEncoder(w).Encode(map[string]any{"key": base64.StdEncoding.EncodeToString(pub.Marshal()), "ready": d.Fingerprint != "", "address": d.Address})
		return
	case "/panel/pair":
		var input struct{ Address, Fingerprint string }
		if r.Method != "POST" || json.NewDecoder(r.Body).Decode(&input) != nil {
			w.WriteHeader(400)
			return
		}
		d.Address = strings.TrimSpace(input.Address)
		d.Fingerprint = strings.TrimSpace(input.Fingerprint)
		if !strings.Contains(d.Address, ":") {
			d.Address += ":22"
		}
		host, port, err := net.SplitHostPort(d.Address)
		if err != nil || host == "" || port == "" || !strings.HasPrefix(d.Fingerprint, "SHA256:") {
			w.WriteHeader(400)
			return
		}
		test, err := p.send(d, message{Method: "GET", Route: "overview"})
		if err != nil || test.Status != 200 {
			w.WriteHeader(502)
			return
		}
		p.mu.Lock()
		defer p.mu.Unlock()
		if p.save(d) != nil {
			w.WriteHeader(500)
			return
		}
		p.device = d
		w.Write([]byte("{}"))
		return
	}
	if !strings.HasPrefix(r.URL.Path, "/panel/") || d.Fingerprint == "" || (r.Method != "GET" && r.Method != "PUT") {
		w.WriteHeader(403)
		return
	}
	m := message{Method: r.Method, Route: strings.TrimPrefix(r.URL.RequestURI(), "/panel/")}
	if r.Method == "PUT" {
		data, err := io.ReadAll(r.Body)
		if err != nil || !json.Valid(data) {
			w.WriteHeader(400)
			return
		}
		m.Body = data
	}
	res, err := p.send(d, m)
	if err != nil || res.Status == 401 {
		w.WriteHeader(502)
		return
	}
	w.WriteHeader(res.Status)
	w.Write(res.Body)
}
func launch() error {
	dir, err := os.UserConfigDir()
	if err != nil {
		return err
	}
	dir = filepath.Join(dir, "MewoPanel")
	if err = os.MkdirAll(dir, 0700); err != nil {
		return err
	}
	p := &panel{file: filepath.Join(dir, "device.dat"), token: rand.Text(), done: make(chan struct{}, 1), last: time.Now(), send: remote}
	data, err := os.ReadFile(p.file)
	if os.IsNotExist(err) {
		_, key, e := ed25519.GenerateKey(rand.Reader)
		if e != nil {
			return e
		}
		p.device.Seed = key.Seed()
		if err = p.save(p.device); err != nil {
			return err
		}
	} else {
		if err != nil {
			return err
		}
		raw, e := unprotect(data)
		if e != nil || json.Unmarshal(raw, &p.device) != nil || len(p.device.Seed) != 32 {
			return errors.New("cannot open saved device")
		}
	}
	listener, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		return err
	}
	defer listener.Close()
	p.host = listener.Addr().String()
	server := &http.Server{Handler: p, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 40 * time.Second}
	defer server.Close()
	ended := make(chan error, 1)
	go func() { ended <- server.Serve(listener) }()
	if err = openBrowser("http://" + p.host + "/#" + p.token); err != nil {
		return err
	}
	tick := time.NewTicker(15 * time.Second)
	defer tick.Stop()
	for {
		select {
		case <-p.done:
			return nil
		case err := <-ended:
			return err
		case <-tick.C:
			p.mu.Lock()
			expired := time.Since(p.last) > 20*time.Minute
			p.mu.Unlock()
			if expired {
				return nil
			}
		}
	}
}
func main() {
	if err := launch(); err != nil {
		showError(fmt.Sprint(err))
	}
}
