CREATE TABLE daily_visits (
 day date NOT NULL,
 visitor text NOT NULL,
 views integer NOT NULL DEFAULT 1,
 PRIMARY KEY (day,visitor)
);
CREATE TABLE spam_totals (
 day date PRIMARY KEY,
 repeats integer NOT NULL DEFAULT 0,
 bursts integer NOT NULL DEFAULT 0,
 links integer NOT NULL DEFAULT 0
);
