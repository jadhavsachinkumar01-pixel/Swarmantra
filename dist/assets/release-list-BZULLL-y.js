import{r as e}from"./app-BWpIBV2c.js";function t(e){return String(e||`draft`).toLowerCase().replace(/[^a-z]+/g,`-`)}function n(n,r,i){if(n.databaseError)return`<section class="feature-panel"><h3>Release data unavailable</h3><div class="feature-empty">${e(n.databaseError)}</div></section>`;let a=n.releases||[],o={"pending-releases":[`submitted`,`pending_review`],"submitted-releases":[`submitted`,`pending_review`],"approved-releases":[`approved`],"rejected-releases":[`rejected`],"draft-releases":[`draft`,`corrections_required`]},s={singles:`Single`,eps:`EP`,albums:`Album`},c=a.filter(e=>o[r]?o[r].includes(e.status):!s[r]||e.release_type===s[r]),l=n.role===`admin`&&[`approvals`,`pending-releases`].includes(r);return`
      <section class="feature-panel release-list-widget" data-release-list="${e(r)}" aria-label="${e(i)}">
        <div class="search-tools">
          <label>Search releases
            <input type="search" placeholder="Title, artist or status" data-release-search>
          </label>
        </div>
        ${c.length?`
          <div class="panel table-wrap">
            <table>
              <thead><tr>
                <th>RELEASE</th><th>ARTIST</th><th>TYPE</th><th>DATE</th><th>STATUS</th>
                ${l?`<th>ACTION</th>`:``}
              </tr></thead>
              <tbody>
                ${c.map(n=>`
                  <tr data-release-row>
                    <td><b>${e(n.title)}</b></td>
                    <td>${e(n.artist_name||``)}</td>
                    <td>${e(n.release_type||``)}</td>
                    <td>${e(n.release_date||`Not set`)}</td>
                    <td>
                      <span class="status-label ${t(n.status)}">${e(n.status)}</span>
                      ${n.rejection_reason?`<p class="rejection-reason">${e(n.rejection_reason)}</p>`:``}
                      ${n.correction_notes?`<p class="rejection-reason">${e(n.correction_notes)}</p>`:``}
                    </td>
                    ${l?`<td class="action-cell">
                      ${[`submitted`,`pending_review`].includes(n.status)?`
                        <button class="btn secondary" data-release-review="approved" data-id="${e(n.id)}">Approve</button>
                        <button class="btn ghost" data-release-review="rejected" data-id="${e(n.id)}">Reject</button>
                        <button class="btn ghost" data-release-review="corrections_required" data-id="${e(n.id)}">Request corrections</button>
                      `:`No review action`}
                    </td>`:``}
                  </tr>
                `).join(``)}
              </tbody>
            </table>
          </div>
        `:`<div class="feature-empty">No database release records match this view.</div>`}
      </section>
    `}export{n as t};