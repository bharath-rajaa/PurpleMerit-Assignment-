import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_OPTIONS = Array.from({ length: 32 }, (_, index) => {
  const minutes = 7 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
});
const INITIAL_BOOKINGS = [
  { id: 'BK-2048', name: 'Priya Sharma', initials: 'PS', brand: 'Velora Beauty', date: 'Today, 2:30 PM', type: 'Brand discovery call', length: '30 min', amount: '$2,800', status: 'pending', color: 'lavender' },
  { id: 'BK-2049', name: 'Fabio Martins', initials: 'FM', brand: 'Northstar Studio', date: 'Today, 4:00 PM', type: 'Campaign consultation', length: '45 min', amount: '$1,500', status: 'accepted', color: 'peach' },
  { id: 'BK-2050', name: 'Kabir Singh', initials: 'KS', brand: 'Good Folk Co.', date: 'Tomorrow, 11:00 AM', type: 'Partnership chat', length: '30 min', amount: '$2,200', status: 'accepted', color: 'blue' },
  { id: 'BK-2051', name: 'Ananya Rao', initials: 'AR', brand: 'Studio Sunday', date: 'Tomorrow, 3:00 PM', type: 'Creative direction', length: '60 min', amount: '$3,400', status: 'accepted', color: 'rose' },
  { id: 'BK-2052', name: 'Maya Lee', initials: 'ML', brand: 'Field Notes', date: 'Fri, 10:30 AM', type: 'Brand discovery call', length: '30 min', amount: '$1,800', status: 'accepted', color: 'mint' },
];

function createSchedule() {
  return {
    hours: {
      Monday: [{ start: '10:00', end: '13:00' }, { start: '15:00', end: '18:00' }],
      Tuesday: [{ start: '09:00', end: '13:00' }, { start: '14:00', end: '18:00' }],
      Wednesday: [{ start: '10:00', end: '14:00' }],
      Thursday: [{ start: '11:00', end: '14:00' }],
      Friday: [{ start: '10:00', end: '16:00' }],
      Saturday: [{ start: '11:00', end: '14:00' }],
      Sunday: [],
    },
    away: [{ id: 'away-1', dates: '15–18', title: 'Travelling', detail: 'Unavailable all day' }],
    rules: { break: '15 min', notice: '24 hours', horizon: '30 days ahead' },
    rates: [{ id: 'rate-1', title: 'Brand & work consultation', length: '30 min', amount: '2800' }],
    timezone: 'Asia/Kolkata',
  };
}

function formatTime(value) {
  const [hours, minutes] = value.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${period}`;
}

function BrandMark() {
  return <span className="dashboard-brand-mark" aria-hidden="true">c</span>;
}

function UserAvatar({ initials = 'KD', color = 'default', small = false }) {
  return <span className={`user-avatar user-avatar--${color}${small ? ' user-avatar--small' : ''}`}>{initials}</span>;
}

function Sidebar({ page, onNavigate, onLogout }) {
  const sections = [
    { title: 'OVERVIEW', links: [['home', '⌂', 'Home'], ['bookings', '▣', 'Bookings'], ['messages', '▤', 'Messages'], ['analytics', '▥', 'Analytics']] },
    { title: 'MAIN', links: [['brands', '◇', 'Brands & Work'], ['automation', '✳', 'DM Automation'], ['schedule', '◷', 'Scheduling Posts']] },
    { title: 'MORE', links: [['wallet', '▱', 'Wallet & Earnings'], ['learn', '⌘', 'Learn & Earn']] },
  ];

  return (
    <aside className="dashboard-sidebar">
      <button className="dashboard-brand" type="button" onClick={() => onNavigate('home')}><BrandMark /><span>Creators.app</span></button>
      <p className="sidebar-label">YOUR WEBSITE</p>
      <button className="website-switcher" type="button" onClick={() => onNavigate('home')}>
        <UserAvatar initials="KD" small /><span>creators.app/karina</span><span className="switch-arrow">⌄</span>
      </button>
      {sections.map(section => (
        <div className="sidebar-section" key={section.title}>
          <p className="sidebar-label">{section.title}</p>
          {section.links.map(([id, icon, label]) => (
            <button key={id} type="button" className={`sidebar-link${page === id ? ' is-active' : ''}`} onClick={() => onNavigate(id)}>
              <span className="sidebar-icon" aria-hidden="true">{icon}</span><span>{label}</span>
              {id === 'brands' && <span className="sidebar-notice">1</span>}
            </button>
          ))}
        </div>
      ))}
      <div className="sidebar-user">
        <UserAvatar initials="KD" small />
        <div><strong>Karina Dang</strong><span>karina.dang@gmail.com</span></div>
        <button type="button" onClick={onLogout} aria-label="Log out">⌄</button>
      </div>
    </aside>
  );
}

function TopBar({ page, onNavigate, onManageAvailability, timezone, onTimezoneChange }) {
  const titles = { home: 'Bookings', bookings: 'Bookings', availability: 'Availability', messages: 'Messages', analytics: 'Analytics', brands: 'Brands & Work', automation: 'DM Automation', schedule: 'Scheduling Posts', wallet: 'Wallet & Earnings', learn: 'Learn & Earn' };
  return (
    <header className="dashboard-topbar">
      <div className="breadcrumb"><button type="button" onClick={() => onNavigate('home')}>‹ Bookings</button><span>/</span><strong>{titles[page] || 'Bookings'}</strong></div>
      <div className="topbar-actions">
        {page === 'availability' && <select aria-label="Timezone" value={timezone} onChange={event => onTimezoneChange(event.target.value)}><option value="Asia/Kolkata">Asia/Kolkata (IST)</option><option value="America/Los_Angeles">America/Los Angeles (PST)</option><option value="Europe/London">Europe/London (GMT)</option></select>}
        {page === 'bookings' && <button className="topbar-manage" type="button" onClick={onManageAvailability}>Manage availability & pricing</button>}
        <button className="notification-button" type="button" aria-label="Notifications">♧<i /></button>
        <UserAvatar initials="KD" small />
      </div>
    </header>
  );
}

function BookingPreviewBar({ onOpen, onToast }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="booking-preview-bar">
      <span className="preview-link-icon">◉</span>
      <div><span>Your booking page</span><strong>creators.app/karina</strong></div>
      <button type="button" onClick={() => {
        if (!navigator.clipboard?.writeText) {
          onToast('Copy is unavailable in this browser context.');
          return;
        }
        navigator.clipboard.writeText('https://creators.app/karina')
          .then(() => setCopied(true))
          .catch(() => {
            setCopied(false);
            onToast('Could not copy the booking link. Try again.');
          });
      }}>{copied ? 'Copied' : 'Copy'}</button>
      <button className="preview-open" type="button" onClick={onOpen}>↗ <span>Open</span></button>
    </div>
  );
}

function Reminder({ onDismiss, onJoin, onRemind }) {
  return (
    <aside className="booking-reminder" aria-label="Upcoming call reminder">
      <span className="reminder-avatar"><UserAvatar initials="KS" color="blue" small /></span>
      <div className="reminder-copy">
        <span className="reminder-kicker">STARTS IN 10 MIN</span>
        <strong>Your call with Kabir is coming up</strong>
        <span>Kabir Singh · Video call · 30 min</span>
      </div>
      <button type="button" onClick={onRemind}>Remind me in 5 min</button>
      <button className="reminder-join" type="button" onClick={onJoin}>▣ <span>Join lobby</span></button>
      <button className="reminder-close" type="button" onClick={onDismiss} aria-label="Dismiss reminder">×</button>
    </aside>
  );
}

function HomePage({ onSetUp, onNavigate, onAccept, onDecline }) {
  return (
    <div className="dashboard-page home-page">
      <div className="page-heading-row">
        <div><h1>Bookings</h1><p>Get booked for your time, and get paid for your brand.</p></div>
      </div>
      <section className="booking-hero">
        <div className="hero-copy">
          <span className="hero-kicker">BOOKINGS · 1:1 CALLS</span>
          <h2>Get paid for your time,<br />and let brands come to you</h2>
          <p>Fans book paid video or voice calls with you. Brands book calls to talk, collaborate, or just say hi — and you approve every request.</p>
          <button type="button" className="hero-cta" onClick={onSetUp}>Set up bookings <span>↗</span></button>
          <span className="hero-note">Takes about 3 minutes to set up — your page goes live right away.</span>
        </div>
        <div className="hero-call-preview">
          <div className="hero-rings"><i /><i /><i /></div>
          <div className="request-mini-card">
            <div className="mini-request-profile"><UserAvatar initials="PS" color="lavender" /><div><strong>Priya Sharma</strong><span>Velora Beauty · Brand discovery</span></div><b>$2,800</b></div>
            <div className="mini-request-time">Today · 2:30 PM <span>30 min</span></div>
            <div className="mini-request-actions"><button type="button" onClick={onDecline}>Decline</button><button type="button" onClick={onAccept}>Accept</button></div>
            <span className="mini-video-badge">◉ Video call enabled</span>
          </div>
        </div>
      </section>

      <section className="setup-progress">
        <div className="setup-progress-header"><div><span className="progress-icon">✳</span><div><h2>GET STARTED · 2 STEPS + 2 OPTIONAL</h2><p>Your booking page is almost ready</p></div></div><span>0 of 2 done</span></div>
        <div className="setup-steps">
          <article className="setup-step">
            <span className="step-number">1</span><h3>Set your hours & prices</h3>
            <p>Pick when people can book you and what each call costs — all on one page.</p>
            <button type="button" className="dark-small-button" onClick={onSetUp}>Set hours & prices</button>
          </article>
          <article className="setup-step">
            <span className="step-number">2</span><h3>Let AI take brand calls <span className="optional-tag">Optional</span></h3>
            <p>Your AI agent talks to brands, collects info about the project, and sends you a summary.</p>
            <button type="button" className="light-small-button" onClick={() => onNavigate('automation')}>Set up AI agent</button>
          </article>
        </div>
      </section>
      <section className="home-lower-grid">
        <article className="quick-stats-card"><h2>Your booking activity</h2><div className="quick-stats"><div><strong>12</strong><span>Upcoming calls</span></div><div><strong>$8,400</strong><span>Earned this month</span></div><div><strong>4.9 <i>★</i></strong><span>Average rating</span></div></div></article>
        <article className="up-next-card"><div className="up-next-header"><h2>Coming up next</h2><button type="button" onClick={() => onNavigate('bookings')}>View all</button></div><div className="up-next-person"><UserAvatar initials="KS" color="blue" /><div><strong>Kabir Singh</strong><span>Today · 4:30 PM · Video call</span></div><button type="button" onClick={onSetUp}>Join</button></div></article>
      </section>
    </div>
  );
}

function AvailabilityPage({ schedule, setSchedule, saved, saving, activeTab, onTab, onSave, onToast, onOpenAwayModal }) {
  const [copyDay, setCopyDay] = useState('');
  const [copyDays, setCopyDays] = useState([]);

  function toggleDay(day, enabled) {
    setSchedule(current => ({
      ...current,
      hours: { ...current.hours, [day]: enabled ? (current.hours[day].length ? current.hours[day] : [{ start: '10:00', end: '14:00' }]) : [] },
    }));
  }

  function updateSlot(day, index, key, value) {
    setSchedule(current => ({
      ...current,
      hours: {
        ...current.hours,
        [day]: current.hours[day].map((slot, slotIndex) => slotIndex === index ? { ...slot, [key]: value } : slot),
      },
    }));
  }

  function addSlot(day) {
    setSchedule(current => ({
      ...current,
      hours: { ...current.hours, [day]: [...current.hours[day], { start: '10:00', end: '14:00' }] },
    }));
  }

  function removeSlot(day, index) {
    setSchedule(current => ({
      ...current,
      hours: { ...current.hours, [day]: current.hours[day].filter((_, slotIndex) => slotIndex !== index) },
    }));
  }

  function copyHours() {
    if (!copyDays.length) return;
    const sourceHours = schedule.hours[copyDay];
    setSchedule(current => ({
      ...current,
      hours: { ...current.hours, ...Object.fromEntries(copyDays.map(day => [day, sourceHours.map(slot => ({ ...slot }))])) },
    }));
    setCopyDay('');
    setCopyDays([]);
    onToast(`Hours copied to ${copyDays.length} ${copyDays.length === 1 ? 'day' : 'days'}`);
  }

  return (
    <div className="dashboard-page availability-page">
      <div className="page-heading-row availability-heading">
        <div><h1>Availability</h1><p>Set when people can book you, and what your calls cost.</p></div>
        <button type="button" className="save-button" disabled={saved || saving} onClick={onSave}>{saving ? 'Saving…' : 'Save availability'}</button>
      </div>
      <div className="availability-tabs" role="tablist" aria-label="Availability settings">
        <button type="button" role="tab" aria-selected={activeTab === 'availability'} className={activeTab === 'availability' ? 'is-selected' : ''} onClick={() => onTab('availability')}>◷ <span>Availability</span></button>
        <button type="button" role="tab" aria-selected={activeTab === 'pricing'} className={activeTab === 'pricing' ? 'is-selected' : ''} onClick={() => onTab('pricing')}>◇ <span>Pricing</span></button>
      </div>

      {activeTab === 'availability' ? (
        <div className="availability-layout">
          <section className="settings-card weekly-card">
            <div className="settings-card-heading"><div><h2>Weekly hours</h2><p>Set when you’re free. Fans and brands book from these hours — you approve every request. Grand calls follow your AI agent's hours while it's on.</p></div></div>
            <div className="weekday-list">
              {DAYS.map(day => {
                const daySlots = schedule.hours[day];
                const enabled = daySlots.length > 0;
                return (
                  <div className={`weekday-row${enabled ? '' : ' weekday-row--off'}`} key={day}>
                    <label className="weekday-toggle"><input type="checkbox" checked={enabled} onChange={event => toggleDay(day, event.target.checked)} /><span>{day}</span></label>
                    <div className="weekday-slots">
                      {enabled ? daySlots.map((slot, index) => (
                        <div className="time-range" key={`${day}-${index}`}>
                          <select value={slot.start} aria-label={`${day} start time ${index + 1}`} onChange={event => updateSlot(day, index, 'start', event.target.value)}>
                            {TIME_OPTIONS.map(value => <option key={value} value={value}>{formatTime(value)}</option>)}
                          </select>
                          <span>–</span>
                          <select value={slot.end} aria-label={`${day} end time ${index + 1}`} onChange={event => updateSlot(day, index, 'end', event.target.value)}>
                            {TIME_OPTIONS.map(value => <option key={value} value={value}>{formatTime(value)}</option>)}
                          </select>
                          {daySlots.length > 1 && <button type="button" className="remove-time" onClick={() => removeSlot(day, index)} aria-label={`Remove ${day} time`}>×</button>}
                        </div>
                      )) : <span className="day-unavailable">Unavailable</span>}
                      {enabled && <button className="add-time-button" type="button" onClick={() => addSlot(day)} aria-label={`Add hours for ${day}`}>+</button>}
                    </div>
                    <div className="weekday-actions">
                      {enabled && <button type="button" className="copy-day-button" onClick={() => setCopyDay(copyDay === day ? '' : day)}>Copy</button>}
                      {copyDay === day && (
                        <div className="copy-popover">
                          <strong>Copy {day} hours to</strong>
                          {DAYS.filter(otherDay => otherDay !== day).map(otherDay => (
                            <label key={otherDay}><input type="checkbox" checked={copyDays.includes(otherDay)} onChange={event => setCopyDays(current => event.target.checked ? [...current, otherDay] : current.filter(value => value !== otherDay))} />{otherDay}</label>
                          ))}
                          <div><button type="button" onClick={() => setCopyDay('')}>Cancel</button><button type="button" onClick={copyHours}>Copy hours</button></div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="hours-note"><span>ⓘ</span><span>Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</span></div>
          </section>
          <div className="availability-side-column">
            <section className="settings-card unavailable-card">
              <div className="settings-card-heading"><div><h2>Unavailable days</h2><p>No one can book you on these days. If your AI agent is on, it’ll still take brand calls.</p></div></div>
              {schedule.away.map(item => (
                <div className="away-item" key={item.id}><span className="away-icon">◷</span><div><strong>{item.title}</strong><span>{item.dates}</span><small>{item.detail}</small></div><button type="button" aria-label={`Remove ${item.title}`} onClick={() => setSchedule(current => ({ ...current, away: current.away.filter(away => away.id !== item.id) }))}>×</button></div>
              ))}
              <button type="button" className="outline-wide-button" onClick={onOpenAwayModal}>Add unavailable days</button>
            </section>
            <section className="settings-card booking-rules-card">
              <div className="settings-card-heading"><div><h2>Booking rules</h2><p>Recommended settings — most creators keep these.</p></div></div>
              {[
                ['break', 'Break between calls', ['No break', '15 min', '30 min', '60 min']],
                ['notice', 'Notice before a booking', ['1 hour', '12 hours', '24 hours', '48 hours']],
                ['horizon', 'Book up to', ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead']],
              ].map(([key, title, options]) => (
                <label className="rule-row" key={key}><span>{title}</span><select value={schedule.rules[key]} onChange={event => setSchedule(current => ({ ...current, rules: { ...current.rules, [key]: event.target.value } }))}>{options.map(option => <option key={option}>{option}</option>)}</select></label>
              ))}
              <button className="reset-rules" type="button" onClick={() => setSchedule(current => ({ ...current, rules: createSchedule().rules }))}>Reset to recommended</button>
            </section>
            <section className="settings-card barter-card"><h2>Barter collaborations</h2><p>Interested in doing brand collabs for product instead of money? Get invited and set how you want to get paid in your profile.</p><strong>✦ Available to you — under 10,000 Instagram followers</strong><p>All fans become potential barter fans and can book through fans.</p></section>
          </div>
        </div>
      ) : (
        <PricingPanel schedule={schedule} setSchedule={setSchedule} />
      )}
    </div>
  );
}

function PricingPanel({ schedule, setSchedule }) {
  function updateRate(id, key, value) {
    setSchedule(current => ({ ...current, rates: current.rates.map(rate => rate.id === id ? { ...rate, [key]: value } : rate) }));
  }

  function addRate() {
    setSchedule(current => ({ ...current, rates: [...current.rates, { id: `rate-${Date.now()}`, title: 'New call type', length: '30 min', amount: '1500' }] }));
  }

  return (
    <div className="pricing-layout">
      <section className="settings-card pricing-main-card">
        <div className="settings-card-heading"><div><h2>Your call prices</h2><p>Choose what people can book and how much each call costs.</p></div><button className="outline-small-button" type="button" onClick={addRate}>+ Add call type</button></div>
        <div className="pricing-table-head"><span>CALL TYPE</span><span>LENGTH</span><span>PRICE</span><span /></div>
        {schedule.rates.map(rate => (
          <div className="pricing-rate-row" key={rate.id}>
            <input aria-label="Call type" value={rate.title} onChange={event => updateRate(rate.id, 'title', event.target.value)} />
            <select aria-label="Call length" value={rate.length} onChange={event => updateRate(rate.id, 'length', event.target.value)}><option>15 min</option><option>30 min</option><option>45 min</option><option>60 min</option></select>
            <label className="price-input"><span>$</span><input aria-label="Call price" type="number" min="1" value={rate.amount} onChange={event => updateRate(rate.id, 'amount', event.target.value)} /></label>
            <button type="button" aria-label={`Remove ${rate.title}`} onClick={() => setSchedule(current => ({ ...current, rates: current.rates.filter(item => item.id !== rate.id) }))}>×</button>
          </div>
        ))}
        <div className="pricing-tip"><span>✦</span><p>Most creators start with one clear option. You can update your prices anytime, and existing bookings won’t be affected.</p></div>
      </section>
      <aside className="settings-card pricing-preview-card"><span className="eyebrow">YOUR BOOKING PAGE</span><h2>Make time for<br />the right people.</h2><p>Fans and brands can book a call with you based on your schedule.</p><div className="pricing-preview-offer"><span>Brand & work consultation</span><strong>$2,800</strong><small>30 minute video call</small></div><button type="button" className="dark-small-button">Book a call</button></aside>
    </div>
  );
}

function BookingsPage({ bookings, setBookings, activeTab, setActiveTab, search, setSearch, onDetails, onDecline, onJoin, onManage }) {
  const visibleBookings = useMemo(() => bookings.filter(booking => {
    const matchesTab = activeTab === 'Upcoming' ? booking.status !== 'declined' && booking.status !== 'completed' : booking.status === 'declined' || booking.status === 'completed';
    const needle = search.toLowerCase();
    return matchesTab && `${booking.name} ${booking.brand} ${booking.type}`.toLowerCase().includes(needle);
  }), [bookings, activeTab, search]);

  function accept(id) {
    setBookings(current => current.map(booking => booking.id === id ? { ...booking, status: 'accepted' } : booking));
  }

  return (
    <div className="dashboard-page bookings-page">
      <div className="page-heading-row">
        <div><h1>Bookings</h1><p>Manage your calls, requests, and upcoming sessions.</p></div>
        <button type="button" className="topbar-manage" onClick={onManage}>▦ <span>Manage availability & pricing</span></button>
      </div>
      <div className="booking-stats">
        <article><span>Total requests</span><strong>24</strong><small className="stat-positive">↑ 12% this month</small></article>
        <article><span>Upcoming calls</span><strong>12</strong><small>Next call today at 2:30 PM</small></article>
        <article><span>Earned this month</span><strong>$8,400</strong><small className="stat-positive">↑ 8% this month</small></article>
        <article><span>Average rating</span><strong>4.9 <i>★</i></strong><small>From 18 completed calls</small></article>
      </div>
      <div className="bookings-content-grid">
        <section className="settings-card bookings-list-card">
          <div className="bookings-list-heading"><div><h2>Your bookings</h2><p>Requests and calls from fans and brands.</p></div><label className="booking-search"><span>⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search bookings" /></label></div>
          <div className="booking-list-tabs" role="tablist">
            {['Upcoming', 'Past'].map(tab => <button type="button" role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? 'is-active' : ''} key={tab} onClick={() => setActiveTab(tab)}>{tab}<span>{tab === 'Upcoming' ? '12' : '8'}</span></button>)}
            <button type="button" className="list-filter-button">☷ Filters</button>
          </div>
          <div className="booking-list-labels"><span>PERSON</span><span>CALL DETAILS</span><span>DATE & TIME</span><span>PRICE</span><span>STATUS</span><span /></div>
          {visibleBookings.length ? visibleBookings.map(booking => (
            <article className="booking-row" key={booking.id}>
              <div className="booking-person"><UserAvatar initials={booking.initials} color={booking.color} /><div><strong>{booking.name}</strong><span>{booking.brand}</span></div></div>
              <div className="booking-detail"><strong>{booking.type}</strong><span>{booking.length} · Video call</span></div>
              <div className="booking-datetime"><strong>{booking.date.split(',')[0]}</strong><span>{booking.date.includes(',') ? booking.date.split(',')[1].trim() : ''}</span></div>
              <strong className="booking-amount">{booking.amount}</strong>
              <span className={`booking-status booking-status--${booking.status}`}>{booking.status === 'pending' ? 'Needs action' : booking.status}</span>
              <div className="booking-row-actions">
                {booking.status === 'pending' ? <><button type="button" className="row-action-light" onClick={() => onDecline(booking.id)}>Decline</button><button type="button" className="row-action-dark" onClick={() => accept(booking.id)}>Accept</button></> : <button type="button" className="row-action-dark" onClick={() => onJoin(booking.id)}>Join</button>}
                <button type="button" className="row-more" aria-label={`View ${booking.name} details`} onClick={() => onDetails(booking)}>•••</button>
              </div>
            </article>
          )) : <p className="empty-bookings">No bookings match this search.</p>}
        </section>
        <aside className="booking-side-column">
          <section className="settings-card side-call-card">
            <div className="side-call-heading"><span>UP NEXT</span><span className="call-live-dot" /> <span>Today</span></div>
            <UserAvatar initials="KS" color="blue" />
            <h2>Kabir Singh</h2>
            <p>Good Folk Co. · Partnership chat</p>
            <div className="side-call-meta"><span>◷ Today, 4:30 PM</span><span>◉ 30 min</span></div>
            <button type="button" className="row-action-dark join-call-button" onClick={() => onJoin('BK-2050')}>Join call <span>↗</span></button>
            <button type="button" className="side-details-link" onClick={() => onDetails(bookings.find(item => item.id === 'BK-2050'))}>View call details</button>
          </section>
          <section className="settings-card availability-mini-card"><div><h2>Your availability</h2><button type="button" onClick={onManage}>Edit</button></div><span className="availability-mini-status"><i /> Bookings are open</span><p>6 days available this week</p><button className="outline-wide-button" type="button" onClick={onManage}>Manage schedule</button></section>
        </aside>
      </div>
    </div>
  );
}

function PlaceholderPage({ page, onManage }) {
  const titles = { messages: 'Messages', analytics: 'Analytics', brands: 'Brands & Work', automation: 'DM Automation', schedule: 'Scheduling Posts', wallet: 'Wallet & Earnings', learn: 'Learn & Earn' };
  return (
    <div className="dashboard-page placeholder-page">
      <div className="page-heading-row"><div><h1>{titles[page] || 'Dashboard'}</h1><p>Everything you need to run your creator business.</p></div></div>
      <section className="settings-card placeholder-panel"><span className="placeholder-icon">✦</span><h2>Your {titles[page]?.toLowerCase()} live here</h2><p>This section is ready to connect to your creator dashboard.</p><button type="button" className="dark-small-button" onClick={onManage}>Set up bookings</button></section>
    </div>
  );
}

function BookingDetails({ booking, onClose, onAccept, onDecline, onJoin }) {
  if (!booking) return null;
  return (
    <div className="details-overlay" onMouseDown={event => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <aside className="booking-details-panel" aria-label="Booking details">
        <header><span>Booking details</span><button type="button" onClick={onClose} aria-label="Close details">×</button></header>
        <div className="details-person"><UserAvatar initials={booking.initials} color={booking.color} /><div><h2>{booking.name}</h2><span>{booking.brand}</span></div><button type="button" aria-label="More booking options">•••</button></div>
        <span className={`booking-status booking-status--${booking.status}`}>{booking.status === 'pending' ? 'Needs action' : booking.status}</span>
        <div className="details-grid"><div><span>Call</span><strong>{booking.type}</strong></div><div><span>Date & time</span><strong>{booking.date}</strong></div><div><span>Length</span><strong>{booking.length}</strong></div><div><span>Price</span><strong>{booking.amount}</strong></div></div>
        <section className="details-note"><h3>Message from {booking.name.split(' ')[0]}</h3><p>Hi Karina! I’d love to chat about a possible collaboration and share more about what we’re building. Looking forward to connecting.</p></section>
        <div className="details-footer">
          {booking.status === 'pending' ? <><button className="row-action-light" type="button" onClick={() => onDecline(booking.id)}>Decline request</button><button className="row-action-dark" type="button" onClick={() => onAccept(booking.id)}>Accept request</button></> : <button className="row-action-dark" type="button" onClick={() => onJoin(booking.id)}>Join call</button>}
        </div>
      </aside>
    </div>
  );
}

function DashboardModal({ modal, onClose, onSaveDecline, onSaveAway, onUnsavedChoice }) {
  const [reason, setReason] = useState('I’m not available at that time');
  const [message, setMessage] = useState('');
  const [sendMessage, setSendMessage] = useState(true);
  const [selectedDates, setSelectedDates] = useState([]);
  const [awayNote, setAwayNote] = useState('');
  const [calendarMonth, setCalendarMonth] = useState(9);

  useEffect(() => {
    if (modal?.type === 'away') {
      setSelectedDates([]);
      setAwayNote('');
    }
    if (modal?.type === 'decline') {
      setReason('I’m not available at that time');
      setMessage('');
      setSendMessage(true);
    }
  }, [modal]);

  if (!modal) return null;

  if (modal.type === 'unsaved') {
    return (
      <div className="dashboard-modal-backdrop">
        <section className="dashboard-modal unsaved-modal" role="dialog" aria-modal="true" aria-labelledby="unsaved-title">
          <h2 id="unsaved-title">Save changes to availability?</h2>
          <p>You changed your weekly hours. If you leave now, these changes won’t be saved.</p>
          <div className="unsaved-actions"><button type="button" className="row-action-light" onClick={() => onUnsavedChoice('discard')}>Discard</button><button type="button" className="row-action-dark" onClick={() => onUnsavedChoice('save')}>Save availability</button></div>
          <button className="keep-editing" type="button" onClick={onClose}>Keep editing</button>
        </section>
      </div>
    );
  }

  if (modal.type === 'decline') {
    return (
      <div className="dashboard-modal-backdrop">
        <section className="dashboard-modal decline-modal" role="dialog" aria-modal="true" aria-labelledby="decline-title">
          <header><div><h2 id="decline-title">Decline this request?</h2><p>Let them know why you can’t make it.</p></div><button type="button" onClick={onClose} aria-label="Close">×</button></header>
          <label className="modal-field-label">Reason for declining<select value={reason} onChange={event => setReason(event.target.value)}><option>I’m not available at that time</option><option>This collaboration isn’t the right fit</option><option>I need more information</option><option>Other</option></select></label>
          <label className="modal-field-label">Add a message <span>Optional</span><textarea rows="3" placeholder="Write a kind note…" value={message} onChange={event => setMessage(event.target.value)} /></label>
          <label className="send-message-check"><input type="checkbox" checked={sendMessage} onChange={event => setSendMessage(event.target.checked)} /> Send a message to the brand</label>
          <footer><button type="button" className="row-action-light" onClick={onClose}>Cancel</button><button type="button" className="row-action-danger" onClick={() => onSaveDecline(modal.bookingId, { reason, message, sendMessage })}>Decline request</button></footer>
        </section>
      </div>
    );
  }

  if (modal.type === 'away') {
    const daysInMonth = new Date(2026, calendarMonth + 1, 0).getDate();
    const monthName = new Date(2026, calendarMonth, 1).toLocaleString('en-US', { month: 'long' });
    const firstDay = (new Date(2026, calendarMonth, 1).getDay() + 6) % 7;
    return (
      <div className="dashboard-modal-backdrop">
        <section className="dashboard-modal away-modal" role="dialog" aria-modal="true" aria-labelledby="away-title">
          <header><div><h2 id="away-title">Add unavailable days</h2><p>Pick the days you don’t want to receive bookings.</p></div><button type="button" onClick={onClose} aria-label="Close">×</button></header>
          <div className="calendar-month"><button type="button" onClick={() => setCalendarMonth(current => (current + 11) % 12)}>‹</button><strong>{monthName} 2026</strong><button type="button" onClick={() => setCalendarMonth(current => (current + 1) % 12)}>›</button></div>
          <div className="calendar-grid">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => <span className="calendar-weekday" key={`${day}-${index}`}>{day}</span>)}
            {Array.from({ length: firstDay }, (_, index) => <span className="calendar-empty" key={`empty-${index}`} />)}
            {Array.from({ length: daysInMonth }, (_, index) => index + 1).map(day => (
              <button key={day} type="button" className={selectedDates.includes(day) ? 'is-selected' : ''} onClick={() => setSelectedDates(current => current.includes(day) ? current.filter(value => value !== day) : [...current, day])}>{day}</button>
            ))}
          </div>
          <label className="modal-field-label">Note <span>Optional</span><input value={awayNote} onChange={event => setAwayNote(event.target.value)} placeholder="e.g. Travelling" /></label>
          <footer><button type="button" className="row-action-light" onClick={onClose}>Cancel</button><button type="button" className="row-action-dark" disabled={!selectedDates.length} onClick={() => onSaveAway(selectedDates, awayNote)}>Add unavailable days</button></footer>
        </section>
      </div>
    );
  }

  return (
    <div className="dashboard-modal-backdrop">
      <section className="dashboard-modal call-room-modal" role="dialog" aria-modal="true" aria-labelledby="call-room-title">
        <header><span className="call-live-dot" /> LIVE CALL <button type="button" onClick={onClose} aria-label="Close call">×</button></header>
        <div className="call-room-video"><div className="call-room-person"><UserAvatar initials="KS" color="blue" /><h2 id="call-room-title">Kabir Singh</h2><p>Good Folk Co.</p></div><span className="call-room-time">00:00</span></div>
        <div className="call-room-controls"><button type="button">♩<span>Mute</span></button><button type="button">▣<span>Camera</span></button><button type="button">⌑<span>Share</span></button><button className="end-call-button" type="button" onClick={onClose}>End call</button></div>
      </section>
    </div>
  );
}

function PublicBooking({ session, onBack }) {
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [time, setTime] = useState('');
  const [done, setDone] = useState(null);
  const [error, setError] = useState('');
  const today = new Date().toLocaleDateString('en-CA');

  async function pickDate(value) {
    setDate(value);
    setTime('');
    setSlots([]);
    setError('');
    if (!value) return;
    try {
      setSlots(await api(`/slots?date=${encodeURIComponent(value)}`, { token: session.token }));
    } catch (err) {
      setError(err.message);
    }
  }

  async function confirm() {
    try {
      setDone(await api('/bookings', { token: session.token, body: { date, time } }));
    } catch (err) {
      await pickDate(date);
      setError(err.message);
    }
  }

  if (done) {
    return (
      <main className="public-booking-screen">
        <section className="public-booking-card">
          <button className="public-back-button" type="button" onClick={onBack}>‹ Back to dashboard</button>
          <div className="public-booking-success">✓</div><h1>Booking confirmed</h1><p>{done.date} at {done.time}</p>
          <button type="button" className="row-action-dark" onClick={() => { setDone(null); pickDate(''); }}>Book another</button>
        </section>
      </main>
    );
  }

  return (
    <main className="public-booking-screen">
      <section className="public-booking-card">
        <button className="public-back-button" type="button" onClick={onBack}>‹ Back to dashboard</button>
        <span className="public-booking-brand"><BrandMark /> CREATOR BOOKINGS</span>
        <h1>Book a call with Karina</h1><p>Choose a day and an available time.</p>
        <label className="public-date-field">Date<input type="date" min={today} value={date} onChange={event => pickDate(event.target.value)} /></label>
        {date && <div className="public-time-slots">{slots.map(slot => <button key={slot} type="button" aria-pressed={slot === time} onClick={() => setTime(slot)}>{slot}</button>)}</div>}
        {date && !error && !slots.length && <p className="public-empty">No times available. Try another date.</p>}
        {error && <p className="public-error" role="alert">{error}</p>}
        <button type="button" className="row-action-dark public-confirm" disabled={!time} onClick={confirm}>Confirm booking</button>
      </section>
    </main>
  );
}

export default function Booking({ session, onLogout }) {
  const [page, setPage] = useState('home');
  const [availabilityTab, setAvailabilityTab] = useState('availability');
  const [schedule, setSchedule] = useState(createSchedule);
  const [savedSchedule, setSavedSchedule] = useState(createSchedule);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState(null);
  const [reminderVisible, setReminderVisible] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [bookingTab, setBookingTab] = useState('Upcoming');
  const [search, setSearch] = useState('');

  const hasUnsavedChanges = JSON.stringify(schedule) !== JSON.stringify(savedSchedule);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function showToast(message) {
    setToast(message);
  }

  function goToPage(nextPage) {
    if (page === 'availability' && hasUnsavedChanges) {
      setModal({ type: 'unsaved', nextPage });
      return;
    }
    setSelectedBooking(null);
    setPage(nextPage);
  }

  function goToAvailabilityTab(nextTab) {
    if (availabilityTab === nextTab) return;
    if (hasUnsavedChanges) {
      setModal({ type: 'unsaved', nextTab });
      return;
    }
    setAvailabilityTab(nextTab);
  }

  function completeUnsavedChoice(choice) {
    const target = modal;
    if (choice === 'discard') {
      setSchedule(savedSchedule);
    } else {
      setSavedSchedule(schedule);
      showToast('Availability saved. Your booking page is up to date.');
    }
    setModal(null);
    if (target.nextPage) {
      setPage(target.nextPage);
      setSelectedBooking(null);
    }
    if (target.nextTab) setAvailabilityTab(target.nextTab);
  }

  function saveAvailability() {
    setSaving(true);
    window.setTimeout(() => {
      setSavedSchedule(schedule);
      setSaving(false);
      showToast('Availability saved. Your booking page is up to date.');
    }, 550);
  }

  function acceptBooking(id) {
    setBookings(current => current.map(booking => booking.id === id ? { ...booking, status: 'accepted' } : booking));
    setSelectedBooking(null);
    setModal(null);
    showToast('Booking accepted. The brand has been notified.');
  }

  function declineBooking(id, details) {
    setBookings(current => current.map(booking => booking.id === id ? { ...booking, status: 'declined', declineDetails: details } : booking));
    setSelectedBooking(null);
    setModal(null);
    showToast('Request declined. The brand has been notified.');
  }

  function saveUnavailableDays(days, note) {
    setSchedule(current => ({
      ...current,
      away: [...current.away, { id: `away-${Date.now()}`, dates: [...days].sort((a, b) => a - b).join(', '), title: note || 'Unavailable', detail: 'Unavailable all day' }],
    }));
    setModal(null);
  }

  function openCall() {
    setModal({ type: 'call' });
  }

  function renderPage() {
    if (page === 'home') {
      return <HomePage onSetUp={() => goToPage('availability')} onNavigate={goToPage} onAccept={() => acceptBooking('BK-2048')} onDecline={() => setModal({ type: 'decline', bookingId: 'BK-2048' })} />;
    }
    if (page === 'availability') {
      return <AvailabilityPage schedule={schedule} setSchedule={setSchedule} saved={!hasUnsavedChanges} saving={saving} activeTab={availabilityTab} onTab={goToAvailabilityTab} onSave={saveAvailability} onToast={showToast} onOpenAwayModal={() => setModal({ type: 'away' })} />;
    }
    if (page === 'bookings') {
      return <BookingsPage bookings={bookings} setBookings={setBookings} activeTab={bookingTab} setActiveTab={setBookingTab} search={search} setSearch={setSearch} onDetails={setSelectedBooking} onDecline={id => setModal({ type: 'decline', bookingId: id })} onJoin={openCall} onManage={() => goToPage('availability')} />;
    }
    return <PlaceholderPage page={page} onManage={() => goToPage('availability')} />;
  }

  if (page === 'public-booking') return <PublicBooking session={session} onBack={() => setPage('home')} />;

  return (
    <div className="booking-dashboard">
      <Sidebar page={page} onNavigate={goToPage} onLogout={onLogout} />
      <div className="dashboard-main">
        <TopBar page={page} onNavigate={goToPage} onManageAvailability={() => goToPage('availability')} timezone={schedule.timezone} onTimezoneChange={timezone => setSchedule(current => ({ ...current, timezone }))} />
        {renderPage()}
      </div>
      {reminderVisible && page !== 'availability' && <Reminder onDismiss={() => setReminderVisible(false)} onJoin={openCall} onRemind={() => {
        setReminderVisible(false);
        showToast('We’ll remind you again in 5 minutes.');
        window.setTimeout(() => setReminderVisible(true), 5 * 60 * 1000);
      }} />}
      <BookingPreviewBar onOpen={() => goToPage('public-booking')} onToast={showToast} />
      {selectedBooking && <BookingDetails booking={selectedBooking} onClose={() => setSelectedBooking(null)} onAccept={acceptBooking} onDecline={id => {
        setSelectedBooking(null);
        setModal({ type: 'decline', bookingId: id });
      }} onJoin={openCall} />}
      <DashboardModal modal={modal} onClose={() => setModal(null)} onSaveDecline={declineBooking} onSaveAway={saveUnavailableDays} onUnsavedChoice={completeUnsavedChoice} />
      {toast && <div className="dashboard-toast" role="status"><span>✓</span>{toast}</div>}
    </div>
  );
}
