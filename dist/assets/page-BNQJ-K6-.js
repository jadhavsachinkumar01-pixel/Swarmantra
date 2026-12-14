import{t as e}from"./page-shell-gN0e27QI.js";import{r as t}from"./app-BWpIBV2c.js";var n=`<main class="feature-page" data-page="{{page-id}}">\r
    <div class="page-intro">\r
        <h2>{{title}}</h2>\r
        <p>{{description}}</p>\r
    </div>\r
    <section class="feature-panel">\r
        <div class="search-tools"><label>Search<input type="search" placeholder="Search this view"\r
                    data-page-search></label><label>Status<select data-page-filter>\r
                    <option value="">All statuses</option>\r
                    <option>Draft</option>\r
                    <option>Submitted</option>\r
                    <option>Approved</option>\r
                    <option>Rejected</option>\r
                </select></label></div>\r
        <div class="feature-empty">No records are connected to this page yet. Existing business data is not changed by\r
            this frontend.</div>\r
    </section>\r
</main>`,r=`User Management`,i={title:r,render({account:i}){let a=e(n,{title:r,description:`Registered accounts and approval status from Supabase.`,slug:`users`});if(i.databaseError)return a.replace(/<div class="feature-empty">[\s\S]*?<\/div>/,`<div class="feature-empty">${t(i.databaseError)}</div>`);let o=i.profiles||[],s=o.length?`
    <div class="panel table-wrap">
      <table><thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>STATUS</th><th>ACTION</th></tr></thead>
      <tbody>${o.map(e=>`
        <tr>
          <td>${t(e.full_name||`—`)}</td>
          <td>${t(e.email||`—`)}</td>
          <td>${t(e.role||`—`)}</td>
          <td>${t(e.account_status||`pending`)}</td>
          <td>
            ${e.role===`admin`?`Admin`:`
              ${e.account_status===`approved`?``:`<button class="btn secondary" data-account-status="approved" data-user-id="${t(e.id)}">Approve</button>`}
              ${e.account_status===`rejected`?``:`<button class="btn ghost" data-account-status="rejected" data-user-id="${t(e.id)}">Reject</button>`}
              ${e.account_status===`suspended`?``:`<button class="btn ghost" data-account-status="suspended" data-user-id="${t(e.id)}">Suspend</button>`}
              ${e.account_status===`suspended`?`<button class="btn secondary" data-account-status="approved" data-user-id="${t(e.id)}">Reactivate</button>`:``}
            `}
          </td>
        </tr>
      `).join(``)}</tbody></table>
    </div>
  `:`<div class="feature-empty">No registered profile records found.</div>`;return a.replace(/<div class="feature-empty">[\s\S]*?<\/div>/,s)}};export{i as default};