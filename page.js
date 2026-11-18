'use client';
import { useState, useEffect, useCallback } from 'react';
import { sb } from '../lib/browser';

const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
const Tag = ({ s }) => <span className={'tag ' + String(s).split(' ')[0]}>{s}</span>;

function useData(api, path) {
  const [d, setD] = useState(null);
  const load = useCallback(() => api(path).then(setD).catch(e => alert(e.message)), [api, path]);
  useEffect(() => { load(); }, [load]);
  return [d, load];
}

const menus = {
  orang_tua: [
    { icon: '⌂', label: 'Anak Saya', target: 'ortu-anak' },
    { icon: '＋', label: 'Daftar Anak', target: 'tab-daftar' },
    { icon: '▤', label: 'Jadwal & Absensi', target: 'ortu-jadwal' },
    { icon: 'Rp', label: 'Tagihan SPP', target: 'ortu-tagihan' }
  ],
  tutor: [
    { icon: '◷', label: 'Absensi Mengajar', target: 'tutor-absensi' },
    { icon: '▣', label: 'Pilih Kelas', target: 'tutor-kelas' },
    { icon: '✓', label: 'Konfirmasi Sesi', target: 'tutor-konfirmasi' }
  ],
  admin: [
    { icon: 'Rp', label: 'Pembayaran SPP', target: 'tab-bayar' },
    { icon: '▤', label: 'Tindak Lanjut', target: 'tab-tindak' },
    { icon: '▣', label: 'Daftar Tagihan', target: 'admin-tagihan' },
    { icon: '⚙', label: 'Data Master', target: 'admin-master' }
  ],
  pemilik: [
    { icon: '⌂', label: 'Ringkasan', target: 'owner-ringkasan' },
    { icon: 'Rp', label: 'Keuangan', target: 'owner-keuangan' },
    { icon: '◷', label: 'Rekap Honor', target: 'owner-honor' },
    { icon: '▥', label: 'Keterisian Kelas', target: 'owner-kelas' },
    { icon: '!', label: 'Tunggakan', target: 'owner-tunggakan' },
    { icon: '✓', label: 'Keringanan', target: 'owner-keringanan' },
    { icon: '⚙', label: 'Data Master', target: 'owner-master' }
  ]
};

function RadialSidebar({ role }) {
  const [open, setOpen] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [active, setActive] = useState('');
  const items = menus[role] || [];

  useEffect(() => {
    const ids = items.map(x => x.target).filter(x => !x.startsWith('tab-'));
    const nodes = ids.map(id => document.getElementById(id)).filter(Boolean);
    if (!nodes.length || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: '-18% 0px -62% 0px', threshold: [0, .15, .35, .6] });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [role]);

  const go = target => {
    setRotation(v => v + 72);
    setActive(target);
    if (target.startsWith('tab-')) {
      document.getElementById(target)?.click();
      const panelId = target === 'tab-daftar' ? 'ortu-form-daftar' : target === 'tab-bayar' ? 'admin-tagihan' : target === 'tab-tindak' ? 'admin-tindak' : '';
      if (panelId) setTimeout(() => document.getElementById(panelId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      return;
    }
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return <aside className={'radial-side ' + (open ? 'is-open' : 'is-closed')}>
    <div className="radial-wheel" style={{ '--wheel-rotation': `${rotation}deg` }}>
      {items.map(item => <button key={item.target} className={'radial-item ' + (active === item.target ? 'active' : '')} title={item.label} aria-label={item.label} onClick={() => go(item.target)}>
        <span>{item.icon}</span><small>{item.label}</small>
      </button>)}
      <button className="radial-center" onClick={() => setOpen(v => !v)} aria-label="Buka atau tutup menu">
        <span className="radial-mark">BC</span><small>{open ? 'MENU' : 'BUKA'}</small>
      </button>
    </div>
  </aside>;
}

export default function App() {
  const [tok, setTok] = useState(null), [me, setMe] = useState(null), [ready, setReady] = useState(false);

  const api = useCallback(async (p, body) => {
    const r = await fetch('/api/' + p, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
      body: body ? JSON.stringify(body) : undefined
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'Permintaan gagal.');
    return d;
  }, [tok]);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => {
      setTok(data.session?.access_token || null);
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (tok) api('me').then(setMe).catch(() => { setTok(null); setMe(null); });
  }, [tok, api]);

  if (!ready) return <div className="boot-screen"><div className="loader-orbit" /><p>Menyiapkan Bimbel Cerdas...</p></div>;
  if (!tok || !me) return <Login onLogin={setTok} />;

  const label = { pemilik: 'Pemilik', admin: 'Admin', tutor: 'Tutor', orang_tua: 'Orang Tua' }[me.role] || 'Pengguna';

  return <div className="app-shell">
    <RadialSidebar role={me.role} />
    <header className="top">
      <div className="brand-lockup"><div className="brand-logo">BC</div><div><b>Bimbel Cerdas</b><small>LEARN · GROW · ACHIEVE</small></div></div>
      <span className="top-spacer" />
      <div className="user-pill"><span className="online-dot" /><span>{label}</span><small>{me.email}</small></div>
      <button className="btn btn-logout" onClick={async () => { await sb.auth.signOut(); setTok(null); setMe(null); }}>Keluar ↗</button>
    </header>
    <main className="wrap">
      <div className="welcome-strip">
        <div>
          <span className="eyebrow">RUANG KERJA · {label.toUpperCase()}</span>
          <h1>{({ orang_tua: 'Pantau perkembangan anak', tutor: 'Siap mengajar hari ini?', admin: 'Pusat administrasi', pemilik: 'Ringkasan bisnis bimbel' })[me.role] || 'Selamat datang'}</h1>
          <p>{({ orang_tua: 'Semua informasi belajar anak dalam satu tempat.', tutor: 'Kelola sesi kelas dan catat kehadiran dengan mudah.', admin: 'Kelola pembayaran dan tindak lanjut siswa.', pemilik: 'Pantau pemasukan, honor, dan kondisi operasional.' })[me.role] || 'Selamat datang di Bimbel Cerdas.'}</p>
        </div>
        <div className="welcome-seal">BC<span>✦</span></div>
      </div>
      {me.role === 'orang_tua' && <Ortu api={api} />}
      {me.role === 'tutor' && <Tutor api={api} />}
      {me.role === 'admin' && <Admin api={api} />}
      {me.role === 'pemilik' && <Pemilik api={api} />}
      <footer className="app-footer">© {new Date().getFullYear()} Bimbel Cerdas <span>Belajar lebih terarah, tumbuh lebih hebat.</span></footer>
    </main>
  </div>;
}

function Login({ onLogin }) {
  const [daftar, setDaftar] = useState(false), [f, setF] = useState({}), [err, setErr] = useState(''), [loading, setLoading] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });

  const submit = async () => {
    setErr('');
    if (!f.email || !f.password) return setErr('Email dan password wajib diisi.');
    setLoading(true);
    try {
      if (daftar) {
        const r = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(f)
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Pendaftaran akun gagal.');
      }
      const { data, error } = await sb.auth.signInWithPassword({ email: f.email, password: f.password });
      if (error) throw error;
      onLogin(data.session.access_token);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return <div className="login-page">
    <section className="login-story">
      <div className="login-brand"><div className="brand-logo">BC</div><span>BIMBEL CERDAS</span></div>
      <div className="login-story-copy">
        <span className="eyebrow">LEARN · GROW · ACHIEVE</span>
        <h1>Setiap langkah kecil membawa <em>masa depan</em> lebih besar.</h1>
        <p>Ruang belajar dan pengelolaan bimbingan belajar yang terhubung untuk orang tua, tutor, admin, dan pemilik.</p>
      </div>
      <div className="login-bottom"><span>Belajar dengan arah. Bertumbuh dengan percaya diri.</span><span>01 — 04</span></div>
      <div className="login-decoration deco-one" /><div className="login-decoration deco-two" />
    </section>
    <section className="login-form-side">
      <div className="login card">
        <span className="eyebrow">{daftar ? 'MULAI PERJALANAN' : 'SELAMAT DATANG KEMBALI'}</span>
        <h2>{daftar ? 'Buat akun orang tua' : 'Masuk ke akunmu'}</h2>
        <p className="muted">{daftar ? 'Daftarkan akun untuk mulai mengelola informasi belajar anak.' : 'Masuk untuk melanjutkan aktivitas di Bimbel Cerdas.'}</p>
        {daftar && <>
          <label>Nama orang tua</label><input value={f.nama || ''} onChange={set('nama')} placeholder="Nama lengkap" />
          <label>No. HP / WhatsApp</label><input value={f.no_telepon || ''} onChange={set('no_telepon')} placeholder="08xxxxxxxxxx" />
          <label>Alamat</label><input value={f.alamat || ''} onChange={set('alamat')} placeholder="Alamat tempat tinggal" />
        </>}
        <label>Email</label><input type="email" value={f.email || ''} onChange={set('email')} placeholder="nama@email.com" />
        <label>Password</label><input type="password" value={f.password || ''} onChange={set('password')} placeholder="Masukkan password" onKeyDown={e => { if (e.key === 'Enter') submit(); }} />
        {err && <p className="error-note">{err}</p>}
        <button className="btn g login-submit" disabled={loading} onClick={submit}>{loading ? 'Memproses...' : daftar ? 'Daftar & Masuk →' : 'Masuk ke dashboard →'}</button>
        <p className="login-switch"><a href="#" onClick={e => { e.preventDefault(); setDaftar(!daftar); setErr(''); }}>{daftar ? 'Sudah punya akun? Masuk' : 'Orang tua baru? Daftar di sini'}</a></p>
      </div>
      <div className="login-footnote">Akses aman untuk komunitas Bimbel Cerdas</div>
    </section>
  </div>;
}

function Ortu({ api }) {
  const [tab, setTab] = useState('anak'), [anak, load] = useData(api, 'ortu'), [kat] = useData(api, 'katalog'), [f, setF] = useState({ jenis_kelamin: 'L' });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const kelas = (kat?.kelas || []).filter(k => String(k.id_program) === String(f.id_program));

  return <>
    <div className="section-heading"><div><span className="eyebrow">PORTAL ORANG TUA</span><h2>Informasi belajar keluarga</h2></div><span className="section-note">Pendaftaran · Jadwal · Kehadiran · SPP</span></div>
    <div className="tabs">
      <button id="tab-anak" className={'tab ' + (tab === 'anak' ? 'on' : '')} onClick={() => setTab('anak')}>♡ Anak saya</button>
      <button id="tab-daftar" className={'tab ' + (tab === 'daftar' ? 'on' : '')} onClick={() => setTab('daftar')}>＋ Daftarkan anak</button>
    </div>
    {tab === 'anak' && <div id="ortu-anak">
      {(anak || []).map(s => <div className="card" key={s.id_siswa}>
        <div className="card-heading">
          <div><span className="eyebrow">PROFIL SISWA</span><h3>{s.nama_siswa}</h3><p className="muted">{s.jenjang}</p></div>
          <span className="student-avatar">{(s.nama_siswa || 'S').slice(0, 1).toUpperCase()}</span>
        </div>
        {s.pendaftaran?.map((p, i) => <div className="enrollment-row" key={i}>
          <Tag s={p.status_pendaftaran} /><span>{p.kelas?.nama_kelas || 'Kelas belum ditentukan'}</span>
          <small>{p.kelas?.jadwal?.map(j => `${j.hari} ${j.jam_mulai?.slice(0, 5)}-${j.jam_selesai?.slice(0, 5)} (${j.tutor?.nama_tutor})`).join(' · ')}</small>
        </div>)}
        <div className="subsection" id="ortu-jadwal">
          <h3>Riwayat kehadiran</h3>
          <div className="attendance-list">
            {s.absensi.length ? s.absensi.map(a => <span key={a.id_absensi}><Tag s={a.status_kehadiran === 'Hadir' ? 'Hadir' : 'Tidak Hadir'} /> <small>{a.tanggal_absensi}</small></span>) : <p className="muted">Belum ada data kehadiran.</p>}
          </div>
        </div>
        <div className="subsection" id="ortu-tagihan">
          <h3>Tagihan SPP</h3>
          <div className="table-wrap"><table>
            <thead><tr><th>Periode</th><th>Jumlah</th><th>Status</th><th>Pengajuan</th></tr></thead>
            <tbody>{s.tagihan.map(t => <tr key={t.id_tagihan}>
              <td>{t.bulan_tagihan}/{t.tahun_tagihan}</td>
              <td>{rp(t.jumlah_tagihan)}{t.diskon_persen ? ` (diskon ${t.diskon_persen}%)` : ''}</td>
              <td><Tag s={t.status_tagihan} /></td>
              <td>
                {t.status_tagihan !== 'Lunas' && !t.keringanan?.length && <button className="btn btn-small" onClick={async () => {
                  const alasan = prompt('Alasan keringanan/penundaan?');
                  if (alasan) { await api('keringanan', { id_tagihan: t.id_tagihan, alasan }); load(); }
                }}>Ajukan keringanan</button>}
                {t.keringanan?.[0] && <Tag s={'Keringanan: ' + t.keringanan[0].status_keputusan} />}
              </td>
            </tr>)}</tbody>
          </table></div>
        </div>
      </div>)}
      {anak?.length === 0 && <div className="empty-state"><span>♡</span><h3>Belum ada anak terdaftar</h3><p>Mulai pendaftaran untuk melihat informasi belajar anak di sini.</p><button className="btn g" onClick={() => setTab('daftar')}>Daftarkan anak</button></div>}
    </div>}
    {tab === 'daftar' && <div className="card form-card" id="ortu-form-daftar">
      <span className="eyebrow">PENDAFTARAN SISWA BARU</span><h2>Data calon siswa</h2><p className="muted">Biaya pendaftaran Rp100.000 (sekali bayar).</p>
      <div className="form-grid">
        <div><label>Nama siswa</label><input value={f.nama_siswa || ''} onChange={set('nama_siswa')} placeholder="Nama lengkap siswa" /></div>
        <div><label>Tanggal lahir</label><input type="date" value={f.tanggal_lahir || ''} onChange={set('tanggal_lahir')} /></div>
        <div><label>Jenis kelamin</label><select value={f.jenis_kelamin || 'L'} onChange={set('jenis_kelamin')}><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></div>
        <div><label>Asal sekolah</label><input value={f.asal_sekolah || ''} onChange={set('asal_sekolah')} placeholder="Nama sekolah" /></div>
        <div><label>Program</label><select value={f.id_program || ''} onChange={e => {
          const p = kat?.program?.find(x => String(x.id_program) === e.target.value);
          setF({ ...f, id_program: e.target.value, jenjang: p?.jenjang, id_kelas: '' });
        }}>
          <option value="">Pilih program</option>
          {kat?.program?.map(p => <option key={p.id_program} value={p.id_program}>{p.nama_program} — {rp(p.biaya_spp)}/bln</option>)}
        </select></div>
        <div><label>Kelas</label><select value={f.id_kelas || ''} onChange={set('id_kelas')}>
          <option value="">Pilih kelas</option>
          {kelas.map(k => <option key={k.id_kelas} value={k.id_kelas}>{k.nama_kelas} ({k.terisi}/{k.kapasitas_maksimal}{k.terisi >= k.kapasitas_maksimal ? ' · penuh, daftar tunggu' : ''})</option>)}
        </select></div>
      </div>
      <button className="btn g" onClick={async () => {
        try {
          const r = await api('daftar', f);
          alert(r.status + '. Biaya pendaftaran ' + rp(r.biaya_pendaftaran));
          setTab('anak');
          load();
        } catch (e) { alert(e.message); }
      }}>Kirim pendaftaran →</button>
    </div>}
  </>;
}

function Tutor({ api }) {
  const [d] = useData(api, 'tutor'), [j, setJ] = useState(''), [st, setSt] = useState({}), [mengajar, setM] = useState(true), [tgl, setTgl] = useState(new Date().toISOString().slice(0, 10));
  const jd = d?.jadwal?.find(x => String(x.id_jadwal) === j), sis = (d?.siswa || []).filter(x => x.id_kelas === jd?.id_kelas);

  return <div className="section-stack" id="tutor-absensi">
    <div className="section-heading"><div><span className="eyebrow">PORTAL TUTOR</span><h2>Jadwal dan absensi mengajar</h2></div><span className="section-note">Honor dihitung dari sesi terkonfirmasi</span></div>
    <div className="card form-card">
      <span className="eyebrow">CATAT SESI KELAS</span><h2>Absensi mengajar</h2><p className="muted">Pilih sesi yang sudah selesai, lalu isi kehadiran siswa.</p>
      <div className="form-grid">
        <div id="tutor-kelas"><label>Sesi / kelas</label><select value={j} onChange={e => setJ(e.target.value)}>
          <option value="">Pilih sesi mengajar</option>
          {d?.jadwal?.map(x => <option key={x.id_jadwal} value={x.id_jadwal}>{x.kelas?.nama_kelas} · {x.hari} {x.jam_mulai?.slice(0, 5)} {x.milik ? '' : `(pengganti ${x.tutor?.nama_tutor})`}</option>)}
        </select></div>
        <div><label>Tanggal mengajar</label><input type="date" value={tgl} onChange={e => setTgl(e.target.value)} /></div>
      </div>
      {jd && <>
        <div className="table-wrap"><table>
          <thead><tr><th>Nama siswa</th><th>Kehadiran</th></tr></thead>
          <tbody>{sis.map(s => <tr key={s.siswa.id_siswa}>
            <td>{s.siswa.nama_siswa}</td>
            <td><select value={st[s.siswa.id_siswa] || 'Hadir'} onChange={e => setSt({ ...st, [s.siswa.id_siswa]: e.target.value })}><option>Hadir</option><option>Tidak Hadir</option></select></td>
          </tr>)}</tbody>
        </table></div>
        <div className="confirm-session" id="tutor-konfirmasi">
          <label className="check-label"><input type="checkbox" checked={mengajar} onChange={e => setM(e.target.checked)} /> Saya hadir mengajar sesi ini (dihitung untuk honor){!jd.milik && ' — sebagai tutor pengganti'}</label>
          <button className="btn g" onClick={async () => {
            try {
              const r = await api('absensi', {
                id_jadwal: jd.id_jadwal,
                tanggal: tgl,
                hadir_mengajar: mengajar,
                kehadiran: sis.map(s => ({ id_siswa: s.siswa.id_siswa, status: st[s.siswa.id_siswa] || 'Hadir' }))
              });
              alert('Absensi tersimpan' + (r.notifikasi_bolos ? `. ${r.notifikasi_bolos} notifikasi bolos 3× dikirim.` : ''));
            } catch (e) { alert(e.message); }
          }}>Simpan absensi →</button>
        </div>
      </>}
    </div>
    <div className="info-panel"><span>✦</span><div><b>Pengingat honor</b><p>Pastikan kehadiran mengajar dikonfirmasi agar sesi dapat dihitung dalam rekap honor.</p></div></div>
  </div>;
}

function Admin({ api }) {
  const [tab, setTab] = useState('bayar'), [d, load] = useData(api, 'admin'), [k, setK] = useState(null), [fil, setFil] = useState('');

  return <>
    <div className="section-heading"><div><span className="eyebrow">PORTAL ADMIN</span><h2>Administrasi Bimbel Cerdas</h2></div><span className="section-note">Pembayaran · Tunggakan · Tindak lanjut</span></div>
    <div className="tabs">
      <button id="tab-bayar" className={'tab ' + (tab === 'bayar' ? 'on' : '')} onClick={() => setTab('bayar')}>Rp Pembayaran SPP</button>
      <button id="tab-tindak" className={'tab ' + (tab === 'tindak' ? 'on' : '')} onClick={() => setTab('tindak')}>☎ Tindak lanjut bolos</button>
    </div>
    {k && <div className="receipt-card">
      <span className="eyebrow">BIMBEL CERDAS · BUKTI PEMBAYARAN</span><h2>Kuitansi digital</h2>
      <div className="receipt-line"><span>Siswa</span><b>{k.siswa}</b></div>
      <div className="receipt-line"><span>Periode SPP</span><b>{k.periode}</b></div>
      <div className="receipt-line"><span>Jumlah</span><b>{rp(k.jumlah)}</b></div>
      <div className="receipt-line"><span>Tanggal</span><b>{k.tanggal}</b></div>
      <button className="btn" onClick={() => window.print()}>Cetak kuitansi</button> <button className="btn g" onClick={() => setK(null)}>Tutup</button>
    </div>}
    {tab === 'bayar' && <div className="card" id="admin-tagihan">
      <div className="card-heading">
        <div><span className="eyebrow">TAGIHAN BULANAN</span><h2>Daftar pembayaran SPP</h2></div>
        <select className="filter-select" value={fil} onChange={e => setFil(e.target.value)}>
          <option value="">Semua status</option><option>Belum Bayar</option><option>Tunggakan</option><option>Lunas</option>
        </select>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Siswa</th><th>Periode</th><th>Jumlah</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>{(d?.tagihan || []).filter(t => !fil || t.status_tagihan === fil).map(t => <tr key={t.id_tagihan}>
          <td>{t.siswa?.nama_siswa}</td><td>{t.bulan_tagihan}/{t.tahun_tagihan}</td><td>{rp(t.jumlah_tagihan)}</td>
          <td><Tag s={t.status_tagihan} /></td>
          <td>{t.status_tagihan !== 'Lunas' && <button className="btn btn-small" onClick={async () => {
            const r = await api('bayar', { id_tagihan: t.id_tagihan });
            setK(r.kuitansi);
            load();
          }}>Catat pembayaran</button>}</td>
        </tr>)}</tbody>
      </table></div>
    </div>}
    {tab === 'tindak' && <div className="section-stack" id="admin-tindak">
      {(d?.tindak || []).map(t => <div className="card" key={t.id_tindak_lanjut}>
        <div className="card-heading"><div><span className="eyebrow">PERLU TINDAK LANJUT</span><h3>{t.siswa?.nama_siswa}</h3></div><Tag s={t.status_hubungan} /></div>
        <p className="muted">Orang tua: {t.siswa?.parent?.nama_parent} · {t.siswa?.parent?.no_telepon}</p>
        {t.status_hubungan !== 'Selesai' ? <>
          <label>Hasil telepon ke orang tua</label>
          <input id={'h' + t.id_tindak_lanjut} placeholder="Tuliskan hasil percakapan..." />
          <button className="btn g" onClick={async () => {
            await api('tindak', { id: t.id_tindak_lanjut, hasil: document.getElementById('h' + t.id_tindak_lanjut).value });
            load();
          }}>Simpan tindak lanjut</button>
        </> : <p>Hasil: {t.hasil_panggilan}</p>}
      </div>)}
      {d?.tindak?.length === 0 && <div className="empty-state">Tidak ada tindak lanjut yang menunggu.</div>}
    </div>}
    <div id="admin-master"><KelolaData api={api} /></div>
  </>;
}

function Pemilik({ api }) {
  const [d, load] = useData(api, 'pemilik');
  if (!d) return <div className="loading-card">Memuat laporan...</div>;

  return <>
    <div className="section-heading"><div><span className="eyebrow">DASHBOARD PEMILIK</span><h2>Ringkasan keuangan dan operasional</h2></div><span className="section-note">Honor tutor Rp75.000 / sesi</span></div>
    <div className="grid" id="owner-ringkasan">
      <div className="stat"><span className="stat-icon">⌂</span><small>Jumlah kelas aktif</small><div>{d.keterisian.length} kelas</div></div>
      <div className="stat"><span className="stat-icon">✓</span><small>Keringanan menunggu</small><div>{d.keringanan.filter(x => x.status_keputusan === 'Menunggu').length}</div></div>
    </div>
    <div className="card" id="owner-keuangan">
      <div className="card-heading"><div><span className="eyebrow">MONITORING KEUANGAN</span><h2>Rekap pemasukan dan kas</h2></div><span className="section-note">Ringkasan bulan berjalan</span></div>
      <div className="grid finance-grid">
        <div className="stat"><span className="stat-icon">↗</span><small>SPP masuk bulan ini</small><div>{rp(d.spp)}</div></div>
        <div className="stat"><span className="stat-icon">◷</span><small>Total honor tutor</small><div>{rp(d.totalHonor)}</div></div>
        <div className="stat"><span className="stat-icon">◇</span><small>Kas (SPP − honor)</small><div>{rp(d.kas)}</div></div>
        <div className="stat"><span className="stat-icon">!</span><small>Tagihan belum lunas</small><div>{d.tunggakan.length}</div></div>
      </div>
    </div>
    <div className="card" id="owner-honor">
      <div className="card-heading"><div><span className="eyebrow">PERHITUNGAN OTOMATIS</span><h2>Rekap honor tutor</h2></div><span className="section-note">Sesi × Rp75.000</span></div>
      <div className="table-wrap"><table><thead><tr><th>Nama tutor</th><th>Jumlah sesi</th><th>Total honor</th></tr></thead>
        <tbody>{d.honor.map(h => <tr key={h.id_tutor}><td>{h.tutor}</td><td>{h.sesi} sesi</td><td><b>{rp(h.total)}</b></td></tr>)}</tbody>
      </table></div>
    </div>
    <div className="card" id="owner-kelas">
      <span className="eyebrow">KAPASITAS KELAS</span><h2>Keterisian kelas</h2>
      {d.keterisian.map(k => <div className="occupancy-row" key={k.nama}>
        <div><b>{k.nama}</b><span>{k.terisi}/{k.kapasitas} siswa {k.terisi < k.minimal && <Tag s="Di bawah minimal" />}</span></div>
        <div className="bar"><i style={{ width: Math.min(100, 100 * k.terisi / k.kapasitas) + '%' }} /></div>
      </div>)}
    </div>
    <div className="card" id="owner-tunggakan">
      <span className="eyebrow">PEMANTAUAN PEMBAYARAN</span><h2>Daftar tunggakan</h2>
      <div className="table-wrap"><table><thead><tr><th>Siswa</th><th>Periode</th><th>Jumlah</th><th>Status</th></tr></thead>
        <tbody>{d.tunggakan.map(t => <tr key={t.id_tagihan}><td>{t.siswa?.nama_siswa}</td><td>{t.bulan_tagihan}/{t.tahun_tagihan}</td><td>{rp(t.jumlah_tagihan)}</td><td><Tag s={t.status_tagihan} /></td></tr>)}</tbody>
      </table></div>
    </div>
    <div className="card" id="owner-keringanan">
      <span className="eyebrow">PERSETUJUAN PEMILIK</span><h2>Permintaan keringanan pembayaran</h2>
      <div className="table-wrap"><table><thead><tr><th>Siswa</th><th>Alasan</th><th>Status</th><th>Keputusan</th></tr></thead>
        <tbody>{d.keringanan.map(k => <tr key={k.id_keringanan}>
          <td>{k.tagihan?.siswa?.nama_siswa}</td><td>{k.alasan}</td><td><Tag s={k.status_keputusan} /></td>
          <td>{k.status_keputusan === 'Menunggu' && <>
            <button className="btn btn-small g" onClick={async () => { await api('keputusan', { id: k.id_keringanan, status: 'Disetujui' }); load(); }}>Setujui</button>{' '}
            <button className="btn btn-small r" onClick={async () => { await api('keputusan', { id: k.id_keringanan, status: 'Ditolak' }); load(); }}>Tolak</button>
          </>}</td>
        </tr>)}</tbody>
      </table></div>
    </div>
    <div id="owner-master"><KelolaData api={api} /></div>
  </>;
}

function KelolaData({ api }) {
  const [table, setTable] = useState('program');
  const [data, setData] = useState(null);
  const [form, setForm] = useState({});
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [akunTutor, setAkunTutor] = useState({
  id_tutor: '',
  email: '',
  password: ''
});
const [loadingAkun, setLoadingAkun] = useState(false);

  const konfigurasi = {
    program: {
      judul: 'Program Bimbel',
      id: 'id_program',
      fields: [
        { name: 'nama_program', label: 'Nama program', type: 'text' },
        { name: 'jenjang', label: 'Jenjang', type: 'select', options: ['SD', 'SMP', 'SMA', 'UTBK'] },
        { name: 'biaya_spp', label: 'Biaya SPP per bulan', type: 'number' },
        { name: 'deskripsi_program', label: 'Deskripsi', type: 'text' }
      ],
      columns: ['nama_program', 'jenjang', 'biaya_spp']
    },
    kelas: {
      judul: 'Data Kelas',
      id: 'id_kelas',
      fields: [
        { name: 'id_program', label: 'ID Program', type: 'number' },
        { name: 'nama_kelas', label: 'Nama kelas', type: 'text' },
        { name: 'kapasitas_maksimal', label: 'Kapasitas maksimal', type: 'number' },
        { name: 'jumlah_minimal', label: 'Jumlah minimal siswa', type: 'number' },
        { name: 'status_kelas', label: 'Status kelas', type: 'select', options: ['Aktif', 'Tidak Aktif', 'Menunggu'] }
      ],
      columns: ['nama_kelas', 'id_program', 'kapasitas_maksimal', 'jumlah_minimal', 'status_kelas']
    },
    tutor: {
      judul: 'Data Tutor',
      id: 'id_tutor',
      fields: [
        { name: 'nama_tutor', label: 'Nama tutor', type: 'text' },
        { name: 'no_telepon', label: 'Nomor telepon', type: 'text' },
        { name: 'alamat', label: 'Alamat', type: 'text' },
        { name: 'bidang_keahlian', label: 'Bidang keahlian', type: 'text' }
      ],
      columns: ['nama_tutor', 'no_telepon', 'bidang_keahlian']
    },
    jadwal: {
      judul: 'Data Jadwal',
      id: 'id_jadwal',
      fields: [
        { name: 'id_kelas', label: 'ID Kelas', type: 'number' },
        { name: 'id_tutor', label: 'ID Tutor', type: 'number' },
        { name: 'hari', label: 'Hari', type: 'select', options: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] },
        { name: 'jam_mulai', label: 'Jam mulai', type: 'time' },
        { name: 'jam_selesai', label: 'Jam selesai', type: 'time' },
        { name: 'durasi', label: 'Durasi (menit)', type: 'number' }
      ],
      columns: ['id_kelas', 'id_tutor', 'hari', 'jam_mulai', 'jam_selesai', 'durasi']
    }
  };

  const cfg = konfigurasi[table];

  const load = async () => {
    setLoading(true);
    try {
      const result = await api('kelola');
      setData(result);
    } catch (e) {
      alert('Gagal mengambil data: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [table]);

  const mulaiEdit = item => {
    setEditId(item[cfg.id]);
    setForm({ ...item });
  };

  const resetForm = () => {
    setEditId(null);
    setForm({});
  };

  const simpan = async () => {
    try {
      const payload = {};
      cfg.fields.forEach(field => {
        const value = form[field.name];
        if (value !== undefined && value !== '') {
          payload[field.name] = field.type === 'number' ? Number(value) : value;
        }
      });

      if (!Object.keys(payload).length) {
        alert('Isi data terlebih dahulu.');
        return;
      }

      await api('kelola', {
        action: editId ? 'update' : 'create',
        table,
        id: editId,
        data: payload
      });

      alert(editId ? 'Data berhasil diperbarui.' : 'Data berhasil ditambahkan.');
      resetForm();
      await load();
    } catch (e) {
      alert('Gagal menyimpan data: ' + e.message);
    }
  };

  const hapus = async item => {
    if (!confirm('Yakin ingin menghapus data ini?')) return;
    try {
      await api('kelola', {
        action: 'delete',
        table,
        id: item[cfg.id]
      });
      alert('Data berhasil dihapus.');
      await load();
    } catch (e) {
      alert('Gagal menghapus data: ' + e.message);
    }
  };

  const daftar = data?.[table] || [];

  return <section className="card form-card" id="data-master">
    <span className="eyebrow">PENGELOLAAN DATABASE</span>
    <h2>Data Master Bimbel Cerdas</h2>
    <p className="muted">Tambah, ubah, dan hapus data program, kelas, tutor, serta jadwal.</p>

    <div className="tabs">
      {Object.entries(konfigurasi).map(([key, value]) => (
        <button key={key} className={'tab ' + (table === key ? 'on' : '')} onClick={() => {
          setTable(key);
          resetForm();
        }}>{value.judul}</button>
      ))}
    </div>

    <div className="subsection">
      <h3>{editId ? 'Ubah ' + cfg.judul : 'Tambah ' + cfg.judul}</h3>
      <div className="form-grid">
        {cfg.fields.map(field => <div key={field.name}>
          <label>{field.label}</label>
          {field.type === 'select' ? (
            <select value={form[field.name] ?? ''} onChange={e => setForm({ ...form, [field.name]: e.target.value })}>
              <option value="">Pilih {field.label}</option>
              {field.options.map(option => <option key={option} value={option}>{option}</option>)}
            </select>
          ) : (
            <input
              type={field.type}
              value={form[field.name] ?? ''}
              onChange={e => setForm({ ...form, [field.name]: e.target.value })}
              placeholder={field.label}
            />
          )}
        </div>)}
      </div>
      <button className="btn g" disabled={loading} onClick={simpan}>{editId ? 'Simpan perubahan' : 'Tambah data'} →</button>
      {editId && <button className="btn" onClick={resetForm}>Batal edit</button>}
    </div>

    <div className="subsection">
      <div className="card-heading">
        <h3>{cfg.judul}</h3>
        <button className="btn btn-small" onClick={load}>Muat ulang</button>
      </div>
      {loading ? <p className="muted">Memuat data...</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr>{cfg.columns.map(column => <th key={column}>{column.replaceAll('_', ' ')}</th>)}<th>Aksi</th></tr></thead>
            <tbody>
              {daftar.map(item => <tr key={item[cfg.id]}>
                {cfg.columns.map(column => <td key={column}>{item[column] ?? '-'}</td>)}
                <td>
                  <button className="btn btn-small" onClick={() => mulaiEdit(item)}>Edit</button>{' '}
                  <button className="btn btn-small r" onClick={() => hapus(item)}>Hapus</button>
                </td>
              </tr>)}
              {daftar.length === 0 && <tr><td colSpan={cfg.columns.length + 1}>Belum ada data.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </section>;
}