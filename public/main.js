const reviewBtn = document.getElementById('reviewBtn');
const output = document.getElementById('output');

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderResult(data) {
  const resultsHtml = (data.results || [])
    .map((item) => {
      const complianceClass = item.isCompliant ? 'ok' : 'bad';
      return `
        <article class="card">
          <h3>${escapeHtml(item.name)} <span class="badge ${complianceClass}">${item.isCompliant ? 'Compliant' : 'Not Compliant'}</span></h3>
          <p><strong>Reasons:</strong></p>
          <ul>${(item.reasons || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
          <p><strong>Suggestions:</strong></p>
          <ul>${(item.suggestions || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
        </article>
      `;
    })
    .join('');

  const newSuggestions = (data.newSuggestions || [])
    .map((name) => `<li>${escapeHtml(name)}</li>`)
    .join('');

  output.innerHTML = `
    <h2>Review Results</h2>
    <p>${escapeHtml(data.summary || '')}</p>
    ${resultsHtml}
    <article class="card">
      <h3>Fresh Naming Suggestions</h3>
      <ul>${newSuggestions}</ul>
    </article>
  `;
  output.classList.remove('hidden');
}

reviewBtn.addEventListener('click', async () => {
  const orgStandard = document.getElementById('orgStandard').value.trim();
  const context = document.getElementById('context').value.trim();
  const candidateNames = document
    .getElementById('candidateNames')
    .value.split('\n')
    .map((v) => v.trim())
    .filter(Boolean);

  if (!orgStandard || candidateNames.length === 0) {
    output.innerHTML = '<p class="error">Please enter your naming standard and at least one candidate name.</p>';
    output.classList.remove('hidden');
    return;
  }

  reviewBtn.disabled = true;
  reviewBtn.textContent = 'Reviewing...';

  try {
    const response = await fetch('/api/naming-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orgStandard, context, candidateNames })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unknown error');
    }

    renderResult(data);
  } catch (error) {
    output.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
    output.classList.remove('hidden');
  } finally {
    reviewBtn.disabled = false;
    reviewBtn.textContent = 'Review Naming';
  }
});
