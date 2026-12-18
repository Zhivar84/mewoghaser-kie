ALTER TABLE profiles DROP CONSTRAINT profiles_extras_check,
 ADD CONSTRAINT profiles_extras_check CHECK (
    extras <@ ARRAY['پاپیون','عینک','تاج','کلاه','شال نعناعی','ملوان','توت‌فرنگی','شنل کیهانی']
 );
