import{r as e}from"./app-BWpIBV2c.js";function t(t){return`<div class="feature-empty">${e(t)}</div>`}function n(n){if(n.databaseError)return`<section class="feature-panel"><h3>Labels unavailable</h3><div class="feature-empty">${e(n.databaseError)}</div></section>`;let r=n.labels||[];return r.length?`
      <section class="feature-panel">
        <div class="feature-actions"><a class="btn" data-route href="/admin/add-label">Add Label</a></div>
        <div class="panel table-wrap">
          <table><thead><tr><th>LABEL</th><th>EMAIL</th><th>PHONE</th><th>STATUS</th></tr></thead>
            <tbody>${r.map(t=>`
              <tr>
                <td>${e(t.name)}</td>
                <td>${e(t.email||`—`)}</td>
                <td>${e(t.phone||`—`)}</td>
                <td><span class="status-label">${e(t.status||`pending`)}</span></td>
              </tr>
            `).join(``)}</tbody>
          </table>
        </div>
      </section>
    `:`
        <section class="feature-panel">
          <div class="feature-actions">
            <a class="btn" data-route href="/admin/add-label">Add Label</a>
          </div>
          ${t(`No label records found in Supabase.`)}
        </section>
      `}function r(n,r){if(n.databaseError)return`<section class="feature-panel"><h3>Producers unavailable</h3><div class="feature-empty">${e(n.databaseError)}</div></section>`;let i=n.producers||[];return`
      <section class="feature-panel">
        <div class="feature-actions"><a class="btn" data-route href="${e(r)}">Add Producer</a></div>
        ${i.length?`
          <div class="panel table-wrap">
            <table><thead><tr><th>PRODUCER</th><th>EMAIL</th><th>NOTES</th><th>STATUS</th></tr></thead>
              <tbody>${i.map(t=>`
                <tr>
                  <td>${e(t.name)}</td>
                  <td>${e(t.email||`—`)}</td>
                  <td>${e(t.notes||`—`)}</td>
                  <td><span class="status-label">${e(t.status||`pending`)}</span></td>
                </tr>
              `).join(``)}</tbody>
            </table>
          </div>
        `:t(`No producer records found in Supabase.`)}
      </section>
    `}function i(){return`
    <section class="feature-panel">
      <form class="feature-form" data-preview-form data-preview-action="label">
        <label>Label name<input name="name" required maxlength="100"></label>
        <label>Official email<input name="email" type="email"></label>
        <label>Phone<input name="phone" type="tel" maxlength="20"></label>
        <div class="full"><button class="btn" type="submit">Create Label</button></div>
      </form>
    </section>
  `}function a(){return`
    <section class="feature-panel">
      <form class="feature-form" data-preview-form data-preview-action="producer">
        <label>Producer name<input name="name" required maxlength="100"></label>
        <label>Email<input name="email" type="email"></label>
        <label class="full">Notes<textarea name="notes" maxlength="300"></textarea></label>
        <div class="full"><button class="btn" type="submit">Create Producer</button></div>
      </form>
    </section>
  `}export{r as i,a as n,n as r,i as t};