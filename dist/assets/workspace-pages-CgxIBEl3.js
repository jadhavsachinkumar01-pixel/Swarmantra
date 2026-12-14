import{n as e,r as t}from"./app-BWpIBV2c.js";function n(e,n){return n.length?`<div class="panel table-wrap"><table><thead><tr>${e.map(e=>`<th>${t(e)}</th>`).join(``)}</tr></thead><tbody>${n.join(``)}</tbody></table></div>`:`<div class="feature-empty">No preview records in this browser session.</div>`}function r(r){let i=e(`tickets`).filter(e=>r.role===`admin`||e.ownerId===r.userId);return r.role===`admin`?`
      <section class="feature-panel">
        <p class="feature-note">Only session-preview requests are listed; no support database is connected.</p>
        ${n([`SUBJECT`,`PRIORITY`,`STATUS`,`ACTION`],i.map(e=>`
          <tr><td>${t(e.subject)}</td><td>${t(e.priority)}</td><td>${t(e.status)}</td>
          <td>${e.status===`Open (preview)`?`<button class="btn secondary" data-ticket-resolve="${t(e.id)}">Resolve preview</button>`:`—`}</td></tr>
        `))}
      </section>
    `:`
    <section class="feature-panel">
      <p class="feature-note">This request remains in this browser session. It is not sent to support.</p>
      <form class="feature-form" data-preview-form data-preview-action="ticket">
        <label>Subject<input name="subject" required maxlength="150"></label>
        <label>Priority<select name="priority"><option>Normal</option><option>High</option><option>Low</option></select></label>
        <label class="full">Message<textarea name="message" required maxlength="3000"></textarea></label>
        <div class="full"><button class="btn" type="submit">Create Request Preview</button></div>
      </form>
      <h3>My request previews</h3>
      ${n([`SUBJECT`,`PRIORITY`,`STATUS`],i.map(e=>`<tr><td>${t(e.subject)}</td><td>${t(e.priority)}</td><td>${t(e.status)}</td></tr>`))}
    </section>
  `}function i(n){let r=e(`announcements`);return`
    <section class="feature-panel">
      <p class="feature-note">Announcements shown here are temporary previews. Nothing is published or sent.</p>
      ${n.role===`admin`?`
        <form class="feature-form" data-preview-form data-preview-action="announcement">
          <label class="full">Announcement<textarea name="message" required maxlength="1000"></textarea></label>
          <div class="full"><button class="btn" type="submit">Publish Preview</button></div>
        </form>
      `:``}
      ${r.length?r.map(e=>`
        <article class="card announcement-card"><p>${t(e.message)}</p><small>${t(e.createdAt)} · session preview</small></article>
      `).join(``):`<div class="feature-empty">No announcements in this browser session.</div>`}
    </section>
  `}function a(r){return`
    <section class="feature-panel">
      <p class="feature-note">Invitation previews do not create an account or send an email.</p>
      <form class="feature-form" data-preview-form data-preview-action="invitation">
        <label>Email<input name="email" type="email" required></label>
        <label>Access area<select name="access"><option>Release metadata</option><option>Reports (future)</option><option>Support requests</option></select></label>
        <div class="full"><button class="btn" type="submit">Add Invitation Preview</button></div>
      </form>
      ${n([`EMAIL`,`ACCESS`,`STATUS`],e(`invitations`).filter(e=>e.ownerId===r.userId).map(e=>`<tr><td>${t(e.email)}</td><td>${t(e.access)}</td><td>${t(e.status)}</td></tr>`))}
    </section>
  `}function o(e){return`
    <section class="feature-panel">
      <p class="feature-note">Profile values below are shown from the authenticated session. Save Preview changes only this tab's display.</p>
      <form class="feature-form" data-preview-form data-preview-action="profile">
        <label>Full name<input name="fullName" value="${t(e.fullName||``)}" maxlength="100"></label>
        <label>Email<input value="${t(e.email||``)}" disabled></label>
        <label>Account type<input value="${t(e.role)}" disabled></label>
        <div class="full"><button class="btn" type="submit">Save Preview</button></div>
      </form>
    </section>
  `}function s(){return`
    <section class="feature-panel">
      <p class="feature-note">This is not an audit log. Entries exist only in this browser session.</p>
      ${n([`ACTION`,`TIME`],e(`activity`).map(e=>`<tr><td>${t(e.label)}</td><td>${t(e.createdAt)}</td></tr>`))}
    </section>
  `}function c(e){if(e.databaseError)return`<section class="feature-panel"><h3>Notifications</h3><div class="feature-empty">${t(e.databaseError)}</div></section>`;let n=e.notifications||[];return`
    <section class="feature-panel">
      <div class="feature-actions">
        ${n.some(e=>!e.is_read)?`<button class="btn" data-notifications-read>Mark all read</button>`:``}
      </div>
      ${n.length?`
        <div class="panel table-wrap">
          <table><thead><tr><th>NOTIFICATION</th><th>MESSAGE</th><th>STATUS</th><th>TIME</th><th>ACTION</th></tr></thead>
          <tbody>${n.map(e=>`
            <tr>
              <td>${t(e.title)}</td>
              <td>${t(e.message)}</td>
              <td>${e.is_read?`Read`:`Unread`}</td>
              <td>${t(e.created_at||`—`)}</td>
              <td>${e.is_read?`—`:`<button class="btn ghost" data-notification-read="${t(e.id)}">Mark read</button>`}</td>
            </tr>
          `).join(``)}</tbody></table>
        </div>
      `:`<div class="feature-empty">No notifications found.</div>`}
    </section>
  `}export{r as a,o as i,i as n,a as o,c as r,s as t};