export function updateHeader(pageTitle, titleText, account) {
  pageTitle.textContent = titleText;
  const accountName = document.querySelector('.sidebar-bottom b');
  const accountRole = document.querySelector('.sidebar-bottom small');

  if (accountName) accountName.textContent = account.fullName || account.email;
  if (accountRole) {
    accountRole.textContent = {
      admin: 'Administrator',
      label: 'Music Label',
      producer: 'Producer'
    }[account.role];
  }
}
