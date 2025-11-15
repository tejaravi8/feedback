const API_BASE = (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') ? 'http://127.0.0.1:8000/api' : '/api';
let selectedRating = 0;

async function submitFeedback(){
  const name = (document.getElementById('name') && document.getElementById('name').value) || 'Anonymous';
  const mentor = (document.getElementById('mentor') && document.getElementById('mentor').value) || '';
  const week = (document.getElementById('week') && document.getElementById('week').value) || '';
  const comment = (document.getElementById('comment') && document.getElementById('comment').value) || '';

  if(!selectedRating || selectedRating < 1){ alert('Please select a rating'); return; }
  if(comment.length < 3){ alert('Please add a short comment'); return; }

  const payload = { name, mentor, week, rating: selectedRating, comment };

  try {
    const res = await fetch(API_BASE + '/submit/', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    if(res.ok){
      document.getElementById('msg').innerText = 'Saved ✓ Redirecting to feedback...';
      setTimeout(()=> window.location.href = 'feedback.html', 600);
    } else {
      const err = await res.json();
      alert('Error: ' + (err.error || 'Server error'));
    }
  } catch(e){
    alert('Network error. Is the Django server running?');
    console.error(e);
  }
}

function clearForm(){ document.getElementById('name').value=''; document.getElementById('mentor').value=''; document.getElementById('week').value=''; document.getElementById('comment').value=''; selectedRating=0; resetStars(); }

async function loadFeedback(){
  const list = document.getElementById('feedbackList');
  if(!list) return;
  list.innerHTML = '';
  try {
    const res = await fetch(API_BASE + '/list/');
    const data = await res.json();
    if(!Array.isArray(data) || data.length === 0){ list.innerHTML = '<div style="color:#64748b">No feedback yet.</div>'; document.getElementById('avgRating') && (document.getElementById('avgRating').innerText='0.0'); return; }
    // compute avg
    const avg = data.reduce((s,x)=> s + (x.rating||0), 0) / data.length;
    document.getElementById('avgRating') && (document.getElementById('avgRating').innerText = avg.toFixed(1));
    data.forEach(item=>{
      const stars = '★'.repeat(item.rating) + '☆'.repeat(5-item.rating);
      const card = document.createElement('div'); card.className='feedback-card';
      card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><div style="font-weight:800;">${escapeHtml(item.name)} ${item.mentor?('<span style="color:#94a3b8;font-weight:600;margin-left:8px;">• '+escapeHtml(item.mentor)+'</span>'):''}</div><div style="color:var(--gold); font-weight:800;">${stars}</div></div><div style="color:#64748b;margin-top:8px;">${escapeHtml(item.comment)}</div><div style="color:#94a3b8;font-size:12px;margin-top:8px;">${item.created_at}</div>`;
      list.appendChild(card);
    });
  } catch(e){
    console.error(e);
    list.innerHTML = '<div style="color:#64748b">Could not load (server?)</div>';
  }
}

function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, m=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m])); }
document.addEventListener('DOMContentLoaded', ()=> loadFeedback());
