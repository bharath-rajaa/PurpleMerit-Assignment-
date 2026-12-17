import { useRef, useState } from 'react';
import { api } from './api.js';

const passwordPattern = /^(?=.*[a-z])(?=.*\d)(?=.*[^a-z\d]).{8,}$/i;
const palettes = [
  { name: 'Violet', color: '#6238f5' },
  { name: 'Charcoal', color: '#19191d' },
  { name: 'Orange', color: '#ff5a35' },
  { name: 'Rose', color: '#e64b64' },
];

function AvatarMark({ small = false }) {
  return (
    <span className={`avatar-mark${small ? ' avatar-mark--small' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5.5 19c.5-3.1 3.1-5 6.5-5s6 1.9 6.5 5" />
      </svg>
    </span>
  );
}

function Brand({ onClick }) {
  return (
    <button className="brand" type="button" onClick={onClick} aria-label="Creators.app home">
      <span className="brand-icon">c</span>
      <span>creators<span className="brand-dot">.</span>app</span>
    </button>
  );
}

function SocialButton({ provider, onClick }) {
  return (
    <button className="social-button" type="button" onClick={onClick}>
      {provider === 'Google'
        ? <span className="google-mark" aria-hidden="true">G</span>
        : <svg className="apple-mark" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M12.8 9.5c0-1.6 1.3-2.4 1.3-2.4-.7-1-1.8-1.1-2.2-1.1-.9-.1-1.7.5-2.2.5s-1.2-.5-2-.5c-1 0-1.9.6-2.4 1.5-1.1 1.9-.3 4.7.8 6.2.5.7 1.1 1.5 1.8 1.5s1-.5 2-.5 1.3.5 2.1.5 1.3-.8 1.8-1.5c.6-.8.8-1.6.8-1.6s-1.8-.7-1.8-2.6ZM11.4 4.8c.4-.5.7-1.2.6-1.9-.6 0-1.3.4-1.7.9-.4.4-.7 1.2-.6 1.8.6.1 1.3-.3 1.7-.8Z" /></svg>}
      <span>Sign in with {provider}</span>
    </button>
  );
}

export default function CreatorFlow({ onLogin }) {
  const [step, setStep] = useState('landing');
  const [entryMode, setEntryMode] = useState('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [profile, setProfile] = useState({ firstName: '', lastName: '', username: '' });
  const [photo, setPhoto] = useState('');
  const [photoSaved, setPhotoSaved] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [color, setColor] = useState(palettes[0].color);
  const [font, setFont] = useState('DM Sans');
  const [siteTitle, setSiteTitle] = useState('Maya Chen');
  const [published, setPublished] = useState(false);
  const photoInput = useRef(null);

  function navigate(next) {
    setError('');
    setNotice('');
    setStep(next);
  }

  function showSocialNotice() {
    setError('Social sign-in is not connected yet. Continue with email or phone.');
  }

  function continueFromEntry(event) {
    event.preventDefault();
    setError('');
    if (entryMode === 'phone') {
      navigate('phone');
      return;
    }
    if (!email.trim()) {
      setError('Enter your email address to continue.');
      return;
    }
    navigate(email.trim().toLowerCase() === 'demo@example.com' ? 'login' : 'signup');
  }

  async function submitLogin(event) {
    event.preventDefault();
    setError('');
    try {
      onLogin(await api('/login', { body: { email: email.trim(), password } }));
    } catch (err) {
      setError(err.message);
    }
  }

  function submitSignup(event) {
    event.preventDefault();
    if (!passwordPattern.test(password)) {
      setError('Use at least 8 characters, including a letter, a number, and a symbol.');
      return;
    }
    setProfile(current => ({ ...current, email }));
    navigate('profile');
  }

  function submitPhone(event) {
    event.preventDefault();
    if (phone.replace(/\D/g, '').length < 7) {
      setError('Enter a valid mobile number.');
      return;
    }
    navigate('otp');
  }

  function submitCode(event) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit verification code.');
      return;
    }
    navigate('profile');
  }

  function updateProfile(event) {
    setProfile(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  function selectPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file to upload.');
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('This file is too large. Choose an image under 5 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setError('The selected image could not be read. Try another file.');
        return;
      }
      setPhoto(reader.result);
      setPhotoSaved(false);
      setZoom(1);
      setCropOpen(true);
      setError('');
    };
    reader.onerror = () => setError('The selected image could not be read. Try another file.');
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  function submitProfile(event) {
    event.preventDefault();
    if (!photoSaved) {
      setError('Please upload a profile photo to continue.');
      return;
    }
    if (!profile.firstName.trim() || !profile.lastName.trim() || !profile.username.trim()) {
      setError('Complete your first name, last name, and username.');
      return;
    }
    setSiteTitle(`${profile.firstName.trim()} ${profile.lastName.trim()}`.trim());
    navigate('website');
  }

  function finishWebsite() {
    setPublished(true);
    navigate('complete');
  }

  function resetFlow() {
    setEmail('');
    setPassword('');
    setPhone('');
    setCode('');
    setProfile({ firstName: '', lastName: '', username: '' });
    setPhoto('');
    setPhotoSaved(false);
    setPublished(false);
    navigate('landing');
  }

  const isModal = ['auth', 'login', 'signup', 'phone', 'otp', 'profile'].includes(step);

  return (
    <div className="creator-app">
      {!['website', 'complete'].includes(step) && (
        <>
          <header className="site-nav">
            <Brand onClick={resetFlow} />
            <nav className="site-nav-links" aria-label="Main navigation">
              <a href="#how-it-works">How it works</a>
              <a href="#creators">For creators</a>
              <button type="button" onClick={() => navigate('auth')}>Sign in</button>
              <button className="nav-cta" type="button" onClick={() => navigate('auth')}>Create your website</button>
            </nav>
          </header>

          <main className="landing-page" id="how-it-works">
            <div className="landing-copy">
              <p className="eyebrow">A home for your creativity</p>
              <h1>Lo-Fi Dummy Headline Goes Here</h1>
              <p className="landing-description">
                Share your work, grow your audience, and bring everything you create together in one place.
              </p>
              <div className="landing-actions">
                <button type="button" className="primary-button" onClick={() => navigate('auth')}>Get started</button>
                <button type="button" className="secondary-button" onClick={() => navigate('auth')}>Learn more</button>
              </div>
            </div>
            <div className="landing-art" aria-label="Creator website preview">
              <div className="art-glow" />
              <div className="art-card art-card--back"><span>YOUR WORK</span></div>
              <div className="art-card art-card--front">
                <div className="art-photo" />
                <div className="art-lines"><i /><i /><i /></div>
              </div>
              <div className="art-sticker">made for you</div>
            </div>
            <section className="landing-footnote" id="creators">
              <span>Everything you need to make your own space online.</span>
              <span className="landing-footnote-dot" />
            </section>
          </main>
        </>
      )}

      {step === 'website' && (
        <WebsiteEditor
          color={color}
          font={font}
          profile={profile}
          photo={photo}
          siteTitle={siteTitle}
          onColor={setColor}
          onFont={setFont}
          onTitle={setSiteTitle}
          onPublish={finishWebsite}
          onSkip={finishWebsite}
          onBack={() => navigate('profile')}
        />
      )}

      {step === 'complete' && (
        <main className="completion-page">
          <div className="completion-card">
            <div className="completion-check">✓</div>
            <p className="eyebrow">You did it</p>
            <h1>Your website is ready</h1>
            <p>{published ? 'Your creator page is ready to share.' : 'Your creator page setup is complete.'}</p>
            <button className="primary-button" type="button" onClick={resetFlow}>Back to home</button>
          </div>
        </main>
      )}

      {isModal && (
        <div className="modal-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) navigate('landing');
        }}>
          <section className={`auth-card auth-card--${step}`} role="dialog" aria-modal="true" aria-labelledby="auth-title">
            {step !== 'auth' && (
              <button className="back-button" type="button" onClick={() => {
                if (step === 'login' || step === 'signup') navigate('auth');
                else if (step === 'otp') navigate('phone');
                else if (step === 'profile') navigate('auth');
              }} aria-label="Go back">←</button>
            )}

            {step === 'auth' && (
              <form className="auth-content" onSubmit={continueFromEntry}>
                <AvatarMark />
                <div className="auth-heading">
                  <h2 id="auth-title">Welcome to Creators.app</h2>
                  <p>Please sign in or sign up below.</p>
                </div>
                <div className="label-row">
                  <label className="field-label" htmlFor={entryMode === 'email' ? 'entry-email' : 'entry-phone'}>
                    {entryMode === 'email' ? 'Email' : 'Mobile number'}
                  </label>
                  <button className="text-link" type="button" onClick={() => {
                    setEntryMode(entryMode === 'email' ? 'phone' : 'email');
                    setError('');
                  }}>
                    {entryMode === 'email' ? 'Use Mobile Number' : 'Use Email'}
                  </button>
                </div>
                {entryMode === 'email' ? (
                  <input id="entry-email" className="text-input" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} required />
                ) : (
                  <div className="phone-input">
                    <span>+1</span>
                    <input id="entry-phone" type="tel" placeholder="(000) 000-0000" value={phone} onChange={event => setPhone(event.target.value)} required />
                  </div>
                )}
                <button className="primary-button auth-submit" type="submit">Continue with {entryMode === 'email' ? 'Email' : 'Phone'}</button>
                {error && <p className="form-error" role="alert">{error}</p>}
                <div className="auth-divider"><span>or</span></div>
                <SocialButton provider="Google" onClick={showSocialNotice} />
                <SocialButton provider="Apple" onClick={showSocialNotice} />
                <p className="legal-copy">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</p>
              </form>
            )}

            {step === 'login' && (
              <form className="auth-content auth-content--compact" onSubmit={submitLogin}>
                <h2 id="auth-title" className="sr-only">Sign in with email</h2>
                <div className="account-email">
                  <span>{email}</span>
                  <button type="button" className="text-link" onClick={() => navigate('auth')}>Edit</button>
                </div>
                <div className="form-intro">
                  <strong>Enter your password</strong>
                  <span>Welcome back! Enter your password to continue.</span>
                </div>
                <label className="sr-only" htmlFor="login-password">Password</label>
                <div className="password-input">
                  <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={event => setPassword(event.target.value)} required />
                  <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button>
                </div>
                <button type="button" className="text-link forgot-link" onClick={() => setNotice('Password reset is not configured in this demo.')}>Forgot password?</button>
                {error && <p className="form-error" role="alert">{error}</p>}
                {notice && <p className="form-notice" role="status">{notice}</p>}
                <button className="primary-button auth-submit" type="submit">Log in</button>
              </form>
            )}

            {step === 'signup' && (
              <form className="auth-content auth-content--compact" onSubmit={submitSignup}>
                <h2 id="auth-title" className="sr-only">Create your account</h2>
                <div className="account-email">
                  <span>{email}</span>
                  <button type="button" className="text-link" onClick={() => navigate('auth')}>Edit</button>
                </div>
                <div className="form-intro">
                  <strong>Create a password</strong>
                  <span>You're creating a new Creators.app account.</span>
                </div>
                <label className="sr-only" htmlFor="signup-password">Create a password</label>
                <div className={`password-input${error ? ' password-input--error' : ''}`}>
                  <input id="signup-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a password" value={password} onChange={event => {
                    setPassword(event.target.value);
                    setError('');
                  }} required />
                  <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button>
                </div>
                <p className="field-hint">Use at least 8 characters, including a letter, a number, and a symbol.</p>
                {error && <p className="form-error" role="alert">{error}</p>}
                <button className="primary-button auth-submit" type="submit">Create Account</button>
              </form>
            )}

            {step === 'phone' && (
              <form className="auth-content" onSubmit={submitPhone}>
                <AvatarMark />
                <div className="auth-heading">
                  <h2 id="auth-title">Welcome to Creators.app</h2>
                  <p>Please sign in or sign up below.</p>
                </div>
                <div className="label-row">
                  <label className="field-label" htmlFor="phone-number">Mobile number</label>
                  <button className="text-link" type="button" onClick={() => navigate('auth')}>Use Email</button>
                </div>
                <div className="phone-input">
                  <span>+1</span>
                  <input id="phone-number" type="tel" autoComplete="tel" placeholder="(000) 000-0000" value={phone} onChange={event => setPhone(event.target.value)} required />
                </div>
                {error && <p className="form-error" role="alert">{error}</p>}
                <button className="primary-button auth-submit" type="submit">Send Code</button>
                <p className="field-hint">Demo flow — no SMS is sent.</p>
              </form>
            )}

            {step === 'otp' && (
              <form className="auth-content auth-content--compact" onSubmit={submitCode}>
                <h2 id="auth-title" className="sr-only">OTP verification</h2>
                <div className="form-intro">
                  <strong>Enter verification code</strong>
                  <span>We sent a 6-digit code to {phone || 'your mobile number'}.</span>
                </div>
                <label className="sr-only" htmlFor="verification-code">Verification code</label>
                <input id="verification-code" className="otp-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="• • • • • •" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} required />
                <button type="button" className="text-link resend-link" onClick={() => setNotice('Demo flow — no SMS is sent.')}>Didn't get your code? Resend</button>
                {error && <p className="form-error" role="alert">{error}</p>}
                {notice && <p className="form-notice" role="status">{notice}</p>}
                <button className="primary-button auth-submit" type="submit">Verify</button>
                <p className="field-hint">Demo flow — enter any 6 digits to continue.</p>
              </form>
            )}

            {step === 'profile' && (
              <form className="auth-content profile-content" onSubmit={submitProfile}>
                <h2 id="auth-title">Complete your profile</h2>
                <p className="profile-caption">This is how fans will see you.</p>
                <button className={`profile-photo-button${error && !photoSaved ? ' profile-photo-button--error' : ''}`} type="button" onClick={() => photoInput.current?.click()} aria-label="Upload a profile photo">
                  {photo ? <img src={photo} alt="Profile preview" /> : <AvatarMark />}
                  <span className="photo-edit-mark">+</span>
                </button>
                <input ref={photoInput} className="sr-only" type="file" accept="image/*" onChange={selectPhoto} />
                <span className="field-hint profile-photo-hint">{photoSaved ? 'Photo ready to use' : 'Upload a profile photo'}</span>
                <div className="profile-name-fields">
                  <label>
                    <span className="field-label">First Name</span>
                    <input className="text-input" name="firstName" placeholder="First name" value={profile.firstName} onChange={updateProfile} required />
                  </label>
                  <label>
                    <span className="field-label">Last Name</span>
                    <input className="text-input" name="lastName" placeholder="Last name" value={profile.lastName} onChange={updateProfile} required />
                  </label>
                </div>
                <label>
                  <span className="field-label">Username</span>
                  <input className="text-input" name="username" placeholder="Choose a username" value={profile.username} onChange={updateProfile} required />
                </label>
                <p className="profile-url">creators.app/{profile.username || 'your-name'}</p>
                {error && <p className="form-error" role="alert">{error}</p>}
                <button className="primary-button auth-submit" type="submit">Continue</button>
              </form>
            )}
          </section>
        </div>
      )}

      {cropOpen && (
        <div className="modal-backdrop crop-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) setCropOpen(false);
        }}>
          <section className="crop-card" role="dialog" aria-modal="true" aria-labelledby="crop-title">
            <h2 id="crop-title">Crop your photo</h2>
            <p>For best results, use a square image.</p>
            <div className="crop-preview">
              <img src={photo} alt="Crop preview" style={{ transform: `scale(${zoom})` }} />
            </div>
            <label className="zoom-control">Zoom<input type="range" min="1" max="2.5" step="0.05" value={zoom} onChange={event => setZoom(Number(event.target.value))} /></label>
            <div className="crop-actions">
              <button className="secondary-button" type="button" onClick={() => {
                setCropOpen(false);
                setPhoto('');
                setPhotoSaved(false);
              }}>Cancel</button>
              <button className="primary-button" type="button" onClick={() => {
                setPhotoSaved(true);
                setCropOpen(false);
              }}>Save Photo</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function WebsiteEditor({ color, font, profile, photo, siteTitle, onColor, onFont, onTitle, onPublish, onSkip, onBack }) {
  const username = profile.username || 'your-name';
  return (
    <main className="website-builder">
      <header className="builder-header">
        <Brand onClick={onBack} />
        <div className="builder-header-right"><span className="save-state"><i /> All changes saved</span><button className="preview-button" type="button">Preview</button></div>
      </header>
      <div className="builder-layout">
        <section className="website-preview">
          <div className="preview-toolbar"><span>Preview of your website</span><span className="device-toggle">Desktop　 Mobile</span></div>
          <div className="preview-browser">
            <div className="browser-bar"><span /><span /><span /><span className="browser-address">creators.app/{username}</span></div>
            <div className="creator-site" style={{ '--site-color': color, fontFamily: font }}>
              <header className="creator-site-header">
                <div className="creator-site-brand"><span className="creator-site-avatar">{photo ? <img src={photo} alt="" /> : <AvatarMark small />}</span>{siteTitle || 'Your Name'}</div>
                <nav><span>About</span><span>Work</span><span>Contact</span></nav>
                <button type="button" style={{ backgroundColor: color }}>Follow</button>
              </header>
              <section className="creator-site-hero">
                <div className="creator-site-copy">
                  <span className="site-kicker">CREATOR · ARTIST · STORYTELLER</span>
                  <h1>Making things<br />that feel like <em>you.</em></h1>
                  <p>A little corner of the internet for everything I make and love.</p>
                  <button type="button" style={{ backgroundColor: color }}>Explore my work <span>↗</span></button>
                </div>
                <div className="creator-site-image">{photo && <img src={photo} alt={`${siteTitle}'s profile`} />}</div>
              </section>
              <section className="creator-work">
                <div><span>01 — SELECTED WORK</span><strong>A collection of things<br />made with intention.</strong></div>
                <div className="work-tiles"><i /><i /><i /></div>
              </section>
              <footer className="creator-site-footer">© 2026 {siteTitle || 'Your Name'} <span>Made with creators.app</span></footer>
            </div>
          </div>
        </section>

        <aside className="customize-panel">
          <div className="customize-heading"><p className="eyebrow">Make it yours</p><h1>Make it yours</h1><p>Pick a style for your site. You can change this anytime.</p></div>
          <div className="customize-group">
            <h2>Color</h2>
            <div className="palette-options">
              {palettes.map(item => (
                <button key={item.name} className={`palette-option${color === item.color ? ' is-selected' : ''}`} type="button" onClick={() => onColor(item.color)} aria-label={`${item.name} color`} aria-pressed={color === item.color}>
                  <span style={{ backgroundColor: item.color }} />{item.name}
                </button>
              ))}
            </div>
          </div>
          <div className="customize-group">
            <h2>Fonts</h2>
            <div className="font-options">
              {['DM Sans', 'Georgia', 'Arial', 'Courier New'].map(item => (
                <button key={item} type="button" className={font === item ? 'is-selected' : ''} onClick={() => onFont(item)} style={{ fontFamily: item }} aria-pressed={font === item}>Aa　{item}</button>
              ))}
            </div>
          </div>
          <div className="customize-group">
            <label className="site-title-label" htmlFor="site-title">Your name</label>
            <input id="site-title" className="text-input" value={siteTitle} onChange={event => onTitle(event.target.value)} />
          </div>
          <div className="customize-checks">
            <label><input type="checkbox" defaultChecked /> Put exclusive content for your subscribers</label>
            <label><input type="checkbox" defaultChecked /> Sell memberships to one-off visitors</label>
            <label><input type="checkbox" /> Replace every other link with mine</label>
          </div>
          <div className="builder-actions">
            <button className="primary-button" type="button" onClick={onPublish}>Complete Building the Website</button>
            <button className="secondary-button" type="button" onClick={onSkip}>Skip to Dashboard</button>
          </div>
        </aside>
      </div>
    </main>
  );
}
