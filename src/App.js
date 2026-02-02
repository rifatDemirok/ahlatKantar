import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import logos from './media/ahl.png';

function App() {
  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [kullanici, setKullanici] = useState(null);
  const [loginData, setLoginData] = useState({ kullaniciAdi: '', sifre: '' });
  const [loginHata, setLoginHata] = useState('');
  const [yukleniyor, setYukleniyor] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    tarih: new Date().toISOString().split('T')[0],
    saat: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    fisNo: '',
    tedarikci: '',
    malCinsi: '',
    plaka: '',
    tonaj: '',
    soforAd: '',
    telNo: ''
  });

  const [durum, setDurum] = useState({ mesaj: '', tip: '' });

  // Sayfa yüklendiğinde token kontrolü
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedKullanici = localStorage.getItem('kullanici');

    if (token && savedKullanici) {
      setIsLoggedIn(true);
      setKullanici(JSON.parse(savedKullanici));
    }
    setYukleniyor(false);
  }, []);

  // Login işlemi
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginHata('');

    try {
      const response = await axios.post('/api/login', loginData);
      const { token, kullanici } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('kullanici', JSON.stringify(kullanici));

      setIsLoggedIn(true);
      setKullanici(kullanici);
    } catch (error) {
      setLoginHata(error.response?.data?.error || 'Giriş başarısız');
    }
  };

  // Çıkış işlemi
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('kullanici');
    setIsLoggedIn(false);
    setKullanici(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDurum({ mesaj: '⏳ Kaydediliyor...', tip: 'info' });

    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/kaydet', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setDurum({ mesaj: '✅ Kayıt Başarılı!', tip: 'success' });

      setFormData({
        tarih: new Date().toISOString().split('T')[0],
        saat: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        fisNo: '',
        tedarikci: '',
        malCinsi: '',
        plaka: '',
        tonaj: '',
        soforAd: '',
        telNo: ''
      });

      setTimeout(() => setDurum({ mesaj: '', tip: '' }), 3000);

    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        handleLogout();
        setLoginHata('Oturum süresi doldu, tekrar giriş yapın');
      } else {
        setDurum({ mesaj: '❌ Hata! ' + (error.response?.data?.error || 'Server açık mı?'), tip: 'error' });
      }
    }
  };

  // Yükleniyor ekranı
  if (yukleniyor) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{ color: 'white', fontSize: '18px' }}>Yükleniyor...</div>
      </div>
    );
  }

  // Login ekranı
  if (!isLoggedIn) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        padding: '20px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '45px 35px',
          borderRadius: '20px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          width: '100%',
          maxWidth: '400px'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <img
              src={logos}
              alt="Ahlat Enerji Logo"
              style={{ maxWidth: '140px', height: 'auto', marginBottom: '15px' }}
            />
            <h2 style={{ color: '#2d3748', marginBottom: '5px', fontSize: '26px', fontWeight: '700' }}>
              Kantar Sistemi
            </h2>
            <p style={{ color: '#718096', fontSize: '14px', margin: '0' }}>
              Giriş yapın
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{
                fontSize: '13px',
                fontWeight: '600',
                color: '#4a5568',
                marginBottom: '8px',
                display: 'block',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>Kullanıcı Adı</label>
              <input
                type="text"
                name="kullaniciAdi"
                value={loginData.kullaniciAdi}
                onChange={handleLoginChange}
                required
                autoComplete="username"
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  borderRadius: '10px',
                  border: '2px solid #e2e8f0',
                  fontSize: '16px',
                  outline: 'none',
                  backgroundColor: '#f7fafc',
                  fontWeight: '600',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div>
              <label style={{
                fontSize: '13px',
                fontWeight: '600',
                color: '#4a5568',
                marginBottom: '8px',
                display: 'block',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>Şifre</label>
              <input
                type="password"
                name="sifre"
                value={loginData.sifre}
                onChange={handleLoginChange}
                required
                autoComplete="current-password"
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  borderRadius: '10px',
                  border: '2px solid #e2e8f0',
                  fontSize: '16px',
                  outline: 'none',
                  backgroundColor: '#f7fafc',
                  fontWeight: '600',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {loginHata && (
              <div style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: '#fed7d7',
                color: '#c53030',
                fontSize: '14px',
                textAlign: 'center'
              }}>
                {loginHata}
              </div>
            )}

            <button
              type="submit"
              style={{
                marginTop: '12px',
                padding: '16px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
              }}
            >
              GİRİŞ YAP
            </button>
          </form>

          <div style={{ marginTop: '30px', textAlign: 'center', color: '#a0aec0', fontSize: '12px' }}>
            © 2026 Ahlat Enerji | Kantar Sistemi
          </div>
        </div>
      </div>
    );
  }

  // Ana form (giriş yapılmış)
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '45px 35px',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        width: '100%',
        maxWidth: '480px',
        position: 'relative'
      }}>

        {/* Kullanıcı bilgisi ve çıkış butonu */}
        <div style={{
          position: 'absolute',
          top: '15px',
          right: '15px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <span style={{ fontSize: '13px', color: '#4a5568', fontWeight: '600' }}>
            {kullanici?.adSoyad || kullanici?.kullaniciAdi}
          </span>
          <button
            onClick={handleLogout}
            style={{
              padding: '6px 12px',
              backgroundColor: '#e53e3e',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Çıkış
          </button>
        </div>

        {/* Logo ve Başlık */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <img
            src={logos}
            alt="Ahlat Enerji Logo"
            style={{ maxWidth: '140px', height: 'auto', marginBottom: '15px' }}
          />
          <h2 style={{ color: '#2d3748', marginBottom: '5px', fontSize: '26px', fontWeight: '700' }}>
            Kantar Tartım Sistemi
          </h2>
          <p style={{ color: '#718096', fontSize: '14px', margin: '0' }}>Araç Giriş Kayıt Formu</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

          {/* Tarih ve Saat - Yan Yana */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1 }}>
              <label style={{
                fontSize: '12px',
                color: '#4a5568',
                marginBottom: '6px',
                display: 'block',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>📅 Tarih</label>
              <input
                type="date"
                name="tarih"
                value={formData.tarih}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '2px solid #e2e8f0',
                  fontSize: '15px',
                  transition: 'all 0.3s ease',
                  outline: 'none',
                  backgroundColor: '#f7fafc',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{
                fontSize: '12px',
                color: '#4a5568',
                marginBottom: '6px',
                display: 'block',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>⏰ Saat</label>
              <input
                type="time"
                name="saat"
                value={formData.saat}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '2px solid #e2e8f0',
                  fontSize: '15px',
                  transition: 'all 0.3s ease',
                  outline: 'none',
                  backgroundColor: '#f7fafc',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
          </div>

          {/* Fiş No */}
          <div>
            <label style={{
              fontSize: '13px',
              fontWeight: '700',
              color: '#2d3748',
              marginBottom: '8px',
              display: 'block',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>📄 Fiş No</label>
            <input
              type="text"
              name="fisNo"
              placeholder="Fiş Numarası"
              value={formData.fisNo}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '10px',
                border: '2px solid #e2e8f0',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none',
                backgroundColor: '#f7fafc',
                fontWeight: '600',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>

          {/* Tedarikçi */}
          <div>
            <label style={{
              fontSize: '13px',
              fontWeight: '700',
              color: '#2d3748',
              marginBottom: '8px',
              display: 'block',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>🏢 Tedarikçi</label>
            <select
              name="tedarikci"
              value={formData.tedarikci}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '10px',
                border: '2px solid #e2e8f0',
                fontSize: '16px',
                backgroundColor: '#f7fafc',
                transition: 'all 0.3s ease',
                outline: 'none',
                fontWeight: '600',
                cursor: 'pointer',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            >
              <option value="">Seçiniz...</option>
              <option value="Ünlü Geri Dönüşüm">Ünlü Geri Dönüşüm</option>
              <option value="Barutçu Geri Dönüşüm">Barutçu Geri Dönüşüm</option>
              <option value="Laster">Laster</option>
              <option value="Baloğlu Dönüşüm">Baloğlu Dönüşüm</option>
              <option value="Altı Parmak Dönüşüm">Altı Parmak Dönüşüm</option>
              <option value="Ağbaş Geri Dönüşüm">Ağbaş Geri Dönüşüm</option>
              <option value="Gazisan Geri Dönüşüm">Gazisan Geri Dönüşüm</option>
              <option value="Çivil Geri Dönüşüm">Çivil Geri Dönüşüm</option>
              <option value="Diğer...">Diğer...</option>
            </select>
          </div>

          {/* Mal Cinsi */}
          <div>
            <label style={{
              fontSize: '13px',
              fontWeight: '700',
              color: '#2d3748',
              marginBottom: '8px',
              display: 'block',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>📦 Mal Cinsi</label>
            <select
              name="malCinsi"
              value={formData.malCinsi}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '10px',
                border: '2px solid #e2e8f0',
                fontSize: '16px',
                backgroundColor: '#f7fafc',
                transition: 'all 0.3s ease',
                outline: 'none',
                fontWeight: '600',
                cursor: 'pointer',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            >
              <option value="">Seçiniz...</option>
              <option value="Otomobil ÖTL">Otomobil ÖTL</option>
              <option value="Kamyon ÖTL">Kamyon ÖTL</option>
              <option value="Granül">Granül</option>
              <option value="Raspa">Raspa</option>
              <option value="ÖTR">ÖTR</option>
              <option value="TOZ">TOZ</option>
              <option value="Aramamül">Aramamül</option>
            </select>
          </div>

          {/* Araç Plakası */}
          <div>
            <label style={{
              fontSize: '13px',
              color: '#4a5568',
              marginBottom: '8px',
              display: 'block',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>🚛 Araç Plakası</label>
            <input
              type="text"
              name="plaka"
              placeholder="42 ABC 123"
              value={formData.plaka}
              onChange={handleChange}
              required
              autoComplete="off"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '10px',
                border: '2px solid #e2e8f0',
                fontSize: '16px',
                textTransform: 'uppercase',
                transition: 'all 0.3s ease',
                outline: 'none',
                backgroundColor: '#f7fafc',
                fontWeight: '600',
                letterSpacing: '1px',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>

          {/* Telefon No */}
          <div>
            <label style={{
              fontSize: '13px',
              color: '#4a5568',
              marginBottom: '8px',
              display: 'block',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>📞 Telefon No</label>
            <input
              type="text"
              name="telNo"
              placeholder="05xxxxxxxx"
              value={formData.telNo}
              onChange={handleChange}
              required
              autoComplete="off"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '10px',
                border: '2px solid #e2e8f0',
                fontSize: '16px',
                textTransform: 'uppercase',
                transition: 'all 0.3s ease',
                outline: 'none',
                backgroundColor: '#f7fafc',
                fontWeight: '600',
                letterSpacing: '1px',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>

          {/* Şoför Ad Soyad */}
          <div>
            <label style={{
              fontSize: '13px',
              color: '#4a5568',
              marginBottom: '8px',
              display: 'block',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>Şoför Ad Soyad</label>
            <input
              type="text"
              name="soforAd"
              placeholder="Ad Soyad"
              value={formData.soforAd}
              onChange={handleChange}
              required
              autoComplete="off"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '10px',
                border: '2px solid #e2e8f0',
                fontSize: '16px',
                textTransform: 'uppercase',
                transition: 'all 0.3s ease',
                outline: 'none',
                backgroundColor: '#f7fafc',
                fontWeight: '600',
                letterSpacing: '1px',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>

          {/* Net Gelen */}
          <div>
            <label style={{
              fontSize: '13px',
              color: '#4a5568',
              marginBottom: '8px',
              display: 'block',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>⚖️ Net Gelen (KG)</label>
            <input
              type="number"
              name="tonaj"
              placeholder="15000"
              value={formData.tonaj}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '10px',
                border: '2px solid #e2e8f0',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none',
                backgroundColor: '#f7fafc',
                fontWeight: '600',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>

          {/* Kaydet Butonu */}
          <button
            type="submit"
            style={{
              marginTop: '12px',
              padding: '16px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
            }}
          >
            💾 KAYDET
          </button>
        </form>

        {/* Durum Mesajı */}
        {durum.mesaj && (
          <div style={{
            marginTop: '25px',
            padding: '16px',
            borderRadius: '10px',
            textAlign: 'center',
            fontWeight: '600',
            fontSize: '15px',
            backgroundColor: durum.tip === 'success' ? '#d4edda' : durum.tip === 'error' ? '#f8d7da' : '#d1ecf1',
            color: durum.tip === 'success' ? '#155724' : durum.tip === 'error' ? '#721c24' : '#0c5460',
            border: `2px solid ${durum.tip === 'success' ? '#c3e6cb' : durum.tip === 'error' ? '#f5c6cb' : '#bee5eb'}`,
            animation: 'slideIn 0.3s ease'
          }}>
            {durum.mesaj}
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: '30px', textAlign: 'center', color: '#a0aec0', fontSize: '12px' }}>
          © 2026 Ahlat Enerji | Kantar Sistemi
        </div>
      </div>
    </div>
  );
}

export default App;
