import{r as e}from"./app-BWpIBV2c.js";function t(t){if(t.databaseError)return`<section class="feature-panel"><h3>Data unavailable</h3><div class="feature-empty">${e(t.databaseError)}</div></section>`;if(t.role===`admin`){let n=t.adminDashboard||{users:t.profiles||[],labels:t.labels||[],producers:t.producers||[],releases:t.releases||[],unreadNotifications:(t.notifications||[]).filter(e=>!e.is_read)};return`
      <div class="feature-summary">
        ${[[`Registered users`,n.users.length],[`Pending accounts`,n.users.filter(e=>e.account_status===`pending`).length],[`Approved releases`,n.releases.filter(e=>e.status===`approved`).length],[`Awaiting release review`,n.releases.filter(e=>[`submitted`,`pending_review`].includes(e.status)).length]].map(([t,n])=>`
          <div class="card"><div class="muted">${e(t)}</div><strong>${e(n)}</strong></div>
        `).join(``)}
      </div>
      <section class="feature-panel">
        <h3>Platform records</h3>
        <div class="feature-empty">${n.unreadNotifications.length} unread notifications · ${n.labels.length} labels · ${n.producers.length} producers</div>
      </section>
    `}let n=t.releases||[],r=t.notifications||[];return`
    <div class="feature-summary">
      ${[[`My releases`,n.length],[`Under review`,n.filter(e=>[`submitted`,`pending_review`].includes(e.status)).length],[`Approved`,n.filter(e=>e.status===`approved`).length],[`Unread notifications`,r.filter(e=>!e.is_read).length]].map(([t,n])=>`
        <div class="card"><div class="muted">${e(t)}</div><strong>${e(n)}</strong></div>
      `).join(``)}
    </div>
    <section class="feature-panel">
      <h3>Recent releases</h3>
      ${n.length?`
        <div class="panel table-wrap"><table>
          <thead><tr><th>RELEASE</th><th>ARTIST</th><th>TYPE</th><th>STATUS</th></tr></thead>
          <tbody>${n.slice(0,5).map(t=>`
            <tr><td>${e(t.title)}</td><td>${e(t.artist_name||``)}</td><td>${e(t.release_type||``)}</td><td>${e(t.status)}</td></tr>
          `).join(``)}</tbody>
        </table></div>
      `:`<div class="feature-empty">No release records found.</div>`}
    </section>
  `}export{t};