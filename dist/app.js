(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const dialog = $('#detail-dialog');
  const content = $('#dialog-content');
  let dialogReturnFocus = null;
  let focusAfterClose = null;
  let toastTimer;

  const services = {
    bookkeeping: {
      title: 'Transactional Bookkeeping',
      intro: 'A dependable starting point: keep everyday transactions organized so you can understand the numbers behind your business.',
      items: ['Categorize income and expenses using an agreed chart of accounts.', 'Reconcile bank and credit-card accounts against supporting statements.', 'Track missing records and flag transactions that need your review.', 'Prepare organized books and a summary of outstanding questions.'],
      scope: 'Frequency, transaction volume, historical cleanup, and review responsibilities are agreed before work starts. You retain access to your accounts and approval over financial decisions.'
    },
    reporting: {
      title: 'Compliance & Reporting',
      intro: 'Get financial information into a clearer, more useful shape for your management team and professional advisers.',
      items: ['Prepare agreed financial reports, such as a profit and loss statement and balance sheet.', 'Organize supporting schedules and reconciliation records.', 'Maintain a reporting checklist with agreed deadlines and responsibilities.', 'Coordinate accounting information requested by your CPA or tax adviser.'],
      scope: 'Reporting follows your agreed accounting policies and adviser requirements. Tax returns, statutory filings, legal advice, and audit or assurance work require separate scope and appropriately qualified professionals.'
    },
    planning: {
      title: 'Financial Planning & Analysis',
      intro: 'Give your next business decision a stronger foundation with a practical view of performance and the road ahead.',
      items: ['Build budgets and forecasts from assumptions you can review.', 'Compare actual results with your plan and explain meaningful differences.', 'Track business indicators agreed with your leadership team.', 'Explore scenarios such as hiring, changes in sales, or rising costs.'],
      scope: 'Forecasts are planning tools based on the information and assumptions available. They do not guarantee future results. Strategic decisions and approval of assumptions remain with your business.'
    },
    payroll: {
      title: 'Payroll Support',
      intro: 'Reduce the administrative work around payroll while keeping your team and chosen payroll provider connected.',
      items: ['Help organize approved payroll inputs and employee change information.', 'Check payroll summaries against the inputs your business provides.', 'Coordinate questions and missing information with your payroll provider.', 'Reconcile payroll reports and related accounting entries within the agreed scope.'],
      scope: 'Your authorized team approves payroll. Payroll processing, employment advice, tax deposits, and filings remain with your chosen provider or qualified adviser unless explicitly covered by a separate agreement.'
    },
    payables: {
      title: 'Accounts Payable & Receivable',
      intro: 'Keep a clearer view of what your business owes, what customers owe you, and what needs attention next.',
      items: ['Organize vendor bills and prepare them for your approval workflow.', 'Help prepare customer invoices from approved information.', 'Maintain payable and receivable aging reports.', 'Track outstanding balances and coordinate agreed payment reminders.'],
      scope: 'You approve payments, customer credits, and changes to vendor bank information. Collection activity, payment execution, and any access to banking are defined separately before work begins.'
    },
    catchup: {
      title: 'Catch-up Bookkeeping',
      intro: 'If the books have fallen behind, start with a clear list of what is missing and a manageable plan to get organized.',
      items: ['Review the period and accounts that need attention.', 'Identify missing statements, receipts, and transaction details.', 'Categorize historical transactions and reconcile agreed accounts.', 'Summarize unresolved items and prepare records for your adviser’s review.'],
      scope: 'The completion plan depends on the condition and availability of your records. Historical tax corrections and filings require your tax adviser’s review.'
    },
    close: {
      title: 'Month-end Close Support',
      intro: 'Build a repeatable month-end routine, with fewer loose ends and more useful conversations about your results.',
      items: ['Maintain a close checklist with named responsibilities.', 'Reconcile agreed accounts and prepare supporting schedules.', 'Record approved adjustments and identify outstanding questions.', 'Prepare a monthly reporting pack for review with your team.'],
      scope: 'Close dates, accounting policies, adjustment approvals, and deliverables are agreed with your team. Complex accounting judgments can be referred to your CPA or other qualified adviser.'
    },
    cashflow: {
      title: 'Cash-flow Forecasting',
      intro: 'Understand the timing of money coming in and going out so you can prepare for the weeks ahead.',
      items: ['Map expected customer receipts and scheduled payments.', 'Build a rolling forecast using agreed assumptions.', 'Highlight periods where cash may feel tight.', 'Compare the forecast with actual activity and refresh the plan.'],
      scope: 'A forecast is an estimate, not a guarantee of cash availability. You review the assumptions, make funding decisions, and approve changes to payment priorities.'
    }
  };

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function heading(eyebrow, title) {
    const label = el('p', eyebrow, 'eyebrow');
    const titleNode = el('h2', title);
    titleNode.id = 'dialog-title';
    content.append(label, titleNode);
  }

  function list(items) {
    const node = el('ul', undefined, 'dialog-checklist');
    items.forEach(item => node.append(el('li', item)));
    return node;
  }

  function action(label, handler, secondary = false) {
    const button = el('button', label, secondary ? 'button button-white' : 'button button-navy');
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }

  function showDialog(render) {
    if (!dialog.open) {
      const origin = document.activeElement;
      const sourceDropdown = origin?.closest('.nav-dropdown');
      dialogReturnFocus = sourceDropdown ? $('.nav-trigger', sourceDropdown) : origin;
      if (mainNav.contains(origin) && menuToggle.getAttribute('aria-expanded') === 'true') dialogReturnFocus = menuToggle;
    }
    closeDropdowns();
    closeMobileNav();
    content.replaceChildren();
    render();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('.dialog-close', dialog).focus({ preventScroll: true });
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
  }

  $('.dialog-close', dialog).addEventListener('click', closeDialog);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeDialog();
  });
  dialog.addEventListener('close', () => {
    const target = focusAfterClose || dialogReturnFocus;
    focusAfterClose = null;
    if (target && target.isConnected) target.focus({ preventScroll: true });
  });

  function chooseService(key) {
    const selector = $('#contact-service');
    if (services[key]) selector.value = services[key].title;
    else selector.selectedIndex = selector.options.length - 1;
    focusAfterClose = selector;
    closeDialog();
    $('#contact').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (!dialog.open) selector.focus({ preventScroll: true });
  }

  function showService(key) {
    const service = services[key];
    if (!service) return;
    showDialog(() => {
      heading('SUPPORT THAT MAKES SENSE', service.title);
      content.append(el('p', service.intro), el('h3', 'What support can include'), list(service.items), el('h3', 'A clear scope, from the start'), el('p', service.scope));
      const actions = el('div', undefined, 'dialog-actions');
      actions.append(action('Talk about this service', () => chooseService(key)));
      content.append(actions);
    });
  }

  $$('[data-service]').forEach(button => button.addEventListener('click', () => showService(button.dataset.service)));

  const menuToggle = $('.menu-toggle');
  const mainNav = $('#main-nav');

  function closeDropdowns(except) {
    $$('.nav-dropdown').forEach(dropdown => {
      if (dropdown === except) return;
      dropdown.classList.remove('open');
      $('.nav-trigger', dropdown).setAttribute('aria-expanded', 'false');
      $('.dropdown-panel', dropdown).hidden = true;
    });
  }

  function closeMobileNav() {
    mainNav.classList.remove('mobile-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  }

  closeDropdowns();
  $$('.nav-trigger').forEach(trigger => {
    const dropdown = trigger.closest('.nav-dropdown');
    const panel = $('.dropdown-panel', dropdown);
    trigger.addEventListener('click', () => {
      const opening = trigger.getAttribute('aria-expanded') !== 'true';
      closeDropdowns();
      dropdown.classList.toggle('open', opening);
      trigger.setAttribute('aria-expanded', String(opening));
      panel.hidden = !opening;
    });
    trigger.addEventListener('keydown', event => {
      if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      closeDropdowns(dropdown);
      dropdown.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      const items = $$('a, button', panel);
      (event.key === 'ArrowUp' ? items.at(-1) : items[0])?.focus();
    });
  });

  menuToggle.addEventListener('click', () => {
    const opening = menuToggle.getAttribute('aria-expanded') !== 'true';
    mainNav.classList.toggle('mobile-open', opening);
    menuToggle.setAttribute('aria-expanded', String(opening));
    menuToggle.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation');
    if (!opening) closeDropdowns();
  });

  mainNav.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    closeDropdowns();
    closeMobileNav();
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.nav-dropdown')) closeDropdowns();
    if (!event.target.closest('.site-header')) closeMobileNav();
  });
  document.addEventListener('focusin', event => {
    $$('.nav-dropdown.open').forEach(dropdown => {
      if (!dropdown.contains(event.target)) closeDropdowns();
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || dialog.open) return;
    const openTrigger = $('.nav-dropdown.open .nav-trigger');
    const mobileOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    closeDropdowns();
    if (openTrigger) openTrigger.focus();
    else if (mobileOpen) {
      closeMobileNav();
      menuToggle.focus();
    }
  });

  const finderChoices = [
    { title: 'My books have fallen behind', text: 'Start by getting historical records organized, then build a steady routine.', recommendations: ['catchup', 'bookkeeping'] },
    { title: 'I need help with everyday accounting', text: 'Find support for transactions, monthly reporting, bills, invoices, or payroll records.', recommendations: ['bookkeeping', 'payables', 'close', 'payroll'] },
    { title: 'I want a clearer plan for the future', text: 'Make room for budgeting, forecasting, and understanding what your numbers mean.', recommendations: ['planning', 'cashflow', 'reporting'] }
  ];

  $('#open-finder').addEventListener('click', () => {
    showDialog(() => {
      heading('LET’S FIND YOUR STARTING POINT', 'What would help you most?');
      content.append(el('p', 'Choose the description closest to where your business is today. You can explore each option before deciding.'));
      const options = el('div', undefined, 'finder-options');
      finderChoices.forEach(choice => {
        const button = el('button', undefined, 'finder-option');
        button.type = 'button';
        button.append(el('strong', choice.title), el('span', choice.text));
        button.addEventListener('click', () => showDialog(() => {
          heading('A PRACTICAL PLACE TO BEGIN', choice.title);
          content.append(el('p', choice.text), el('h3', 'Services to explore'));
          const suggestions = el('div', undefined, 'finder-options');
          choice.recommendations.forEach(key => {
            const suggestion = el('button', undefined, 'finder-option');
            suggestion.type = 'button';
            suggestion.append(el('strong', services[key].title), el('span', services[key].intro));
            suggestion.addEventListener('click', () => showService(key));
            suggestions.append(suggestion);
          });
          const actions = el('div', undefined, 'dialog-actions');
          actions.append(action('Help me choose a scope', () => chooseService(null)));
          content.append(suggestions, el('p', 'These are suggested starting points. The final scope is agreed after we understand your records, software, and priorities.'), actions);
        }));
        options.append(button);
      });
      content.append(options);
    });
  });

  const platforms = {
    quickbooks: { name: 'QuickBooks', title: ['Your QuickBooks.', 'A clearer picture.'], description: 'Bring more structure to the records you already keep. Get support with transaction categorization, reconciliations, and preparing reports in your QuickBooks workflow.' },
    sage: { name: 'Sage', title: ['Your Sage workflow.', 'Thoughtful support.'], description: 'Keep accounting records organized within your Sage setup. Discuss support for reconciliations, supplier and customer balances, and agreed financial reporting. We confirm your Sage product and edition before onboarding.' },
    xero: { name: 'Xero', title: ['Your Xero books.', 'A clearer view.'], description: 'Make your Xero workflow easier to manage with support for transaction reviews, bank reconciliations, invoices, and reporting. We agree on access, responsibilities, and the checks your business needs.' },
    zoho: { name: 'Zoho Books', title: ['Your Zoho Books.', 'A simpler routine.'], description: 'Build a consistent accounting rhythm around Zoho Books. Get help organizing transactions, reconciling agreed accounts, tracking bills and invoices, and preparing reports for your review.' }
  };
  const tabs = $$('[data-platform]');
  function selectPlatform(key, moveFocus = false) {
    const platform = platforms[key];
    if (!platform) return;
    tabs.forEach(tab => {
      const selected = tab.dataset.platform === key;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      tab.classList.toggle('active', selected);
      if (selected && moveFocus) tab.focus();
    });
    $('#platform-panel').setAttribute('aria-labelledby', `tab-${key}`);
    $('#platform-title').replaceChildren(document.createTextNode(platform.title[0]), el('br'), document.createTextNode(platform.title[1]));
    $('#platform-description').textContent = platform.description;
    const contactLink = $('#platform-contact');
    contactLink.firstChild.textContent = `Let’s talk about ${platform.name} `;
    contactLink.dataset.selectedPlatform = key;
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectPlatform(tab.dataset.platform));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      selectPlatform(tabs[next].dataset.platform, true);
    });
  });
  $$('[data-platform-link]').forEach(link => link.addEventListener('click', () => selectPlatform(link.dataset.platformLink)));
  $('#platform-contact').addEventListener('click', event => {
    const message = $('#contact-form [name="message"]');
    if (!message.value.trim()) {
      const name = platforms[event.currentTarget.dataset.selectedPlatform || 'quickbooks'].name;
      message.value = `I would like to discuss accounting support for our ${name} workflow.`;
    }
  });
  selectPlatform('quickbooks');

  function filterResources(category) {
    if (!['all', 'articles', 'financial', 'accounting'].includes(category)) return;
    $$('[data-filter]').forEach(button => {
      const active = button.dataset.filter === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    let count = 0;
    $$('[data-category]').forEach(card => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
      if (!card.hidden) count += 1;
    });
    $('#resource-count').textContent = `Showing ${count} ${count === 1 ? 'resource' : 'resources'}`;
  }
  $$('[data-filter]').forEach(button => button.addEventListener('click', () => filterResources(button.dataset.filter)));
  $$('[data-resource-filter]').forEach(link => link.addEventListener('click', () => filterResources(link.dataset.resourceFilter)));

  const articles = {
    outsourcing: {
      category: 'ARTICLES & BLOGS', title: 'Ready to outsource your bookkeeping? Start here.',
      intro: 'A useful handoff begins with a clear picture of your current records and what you want help with. You do not need perfect books to start, but a little preparation makes the first conversation more productive.',
      sections: [
        { title: '1. Define the problem you want to solve', text: 'Are transactions piling up? Do reconciliations take too long? Are reports hard to understand? Write down the recurring tasks that take your time and the information you wish you had. This gives a prospective provider a practical starting point.' },
        { title: '2. Take stock of your records', text: 'List your accounting software, bank and credit-card accounts, payroll provider, and any separate invoicing or payment tools. Note the date through which your books were last reviewed. Tell the provider about missing statements or uncertain balances rather than trying to conceal the gaps.' },
        { title: '3. Separate preparation from approval', text: 'Decide who can prepare entries, who reviews exceptions, and who approves payments or payroll. Keep approval authority clear. Use named user accounts with appropriate permissions instead of sharing your own password.' },
        { title: '4. Agree on specific deliverables', items: ['Which accounts and periods are included?', 'How often will transactions be reviewed and accounts reconciled?', 'What reports will you receive, and when?', 'Who answers questions about missing information?', 'How will your CPA be involved?'] },
        { title: '5. Plan the first review', text: 'Set a first review date and keep a simple list of open questions. Check whether the records, reports, and communication are useful to you. A good working rhythm should make the next month easier to understand, not just produce more files.' }
      ],
      closing: 'A clear scope is more useful than a broad promise. Start with the tasks that matter most, then expand the support as your business needs change.'
    },
    cash: {
      category: 'FINANCIAL INSIGHTS', title: 'Profit and cash flow don’t tell the same story.',
      intro: 'A profitable month can still leave your business short of cash. Profit measures income and expenses under your accounting method; cash flow follows money entering and leaving your accounts. Timing can make the two look very different.',
      sections: [
        { title: 'An invoice is not always money in the bank', text: 'Under accrual accounting, you may record revenue when it is earned, before the customer pays. For example, a $10,000 invoice could appear in revenue while the cash arrives next month. Your profit and loss statement and your bank balance are answering different questions.' },
        { title: 'Some cash movements have a different accounting treatment', text: 'Loan repayments, equipment purchases, owner distributions, and inventory purchases can affect cash differently from current-period profit. The treatment depends on the transaction and your accounting policies. Ask your accountant to explain the items that make the biggest difference in your business.' },
        { title: 'Look at the timing, not only the total', items: ['When are major customer invoices expected to be paid?', 'Which vendor bills, payroll runs, and other payments are approaching?', 'Are late payments becoming a pattern?', 'Are large purchases or annual renewals concentrated in one week?'] },
        { title: 'Build a short rolling view', text: 'Start with your available cash balance. Add expected receipts and subtract scheduled payments by week. Mark uncertain amounts separately and consider what happens if a major customer pays late. Update the view as actual receipts and payments become known.' },
        { title: 'Use the reports together', text: 'Review your profit and loss statement, balance sheet, receivables aging, and cash forecast together. They help explain performance, unpaid balances, and the timing ahead. Confirm the assumptions with your team before using the forecast to make a commitment.' }
      ],
      closing: 'Cash planning does not predict the future with certainty. It helps you spot timing pressures early enough to have a useful conversation about your options.'
    },
    monthend: {
      category: 'ACCOUNTING INSIGHTS', title: 'Your month-end checklist, made a little simpler.',
      intro: 'Month-end is a chance to turn everyday transactions into a coherent picture of your business. A short, repeatable checklist helps your team catch missing information and focus the review on what matters.',
      sections: [
        { title: '1. Gather the source records', text: 'Collect bank and credit-card statements, payment-processor summaries, customer invoices, vendor bills, and payroll reports for the period. Note anything still missing. A shared checklist is more useful than relying on someone’s memory.' },
        { title: '2. Reconcile the agreed accounts', text: 'Compare accounting balances with supporting statements and investigate differences. A matched bank balance is only one part of the review: payment processors, payroll liabilities, and other accounts may also need supporting schedules.' },
        { title: '3. Check what is outstanding', items: ['Review customer balances and identify overdue invoices.', 'Confirm vendor bills are recorded and duplicates are investigated.', 'Review uncategorized transactions and missing receipts.', 'Track questions that require an owner, manager, or CPA decision.'] },
        { title: '4. Review adjustments with the right person', text: 'Items such as prepaid expenses, accruals, depreciation, inventory, and revenue recognition may need attention depending on your business. Follow your agreed accounting policies. Ask your CPA or qualified adviser about judgments that require specialist review.' },
        { title: '5. Turn the reports into a conversation', text: 'Review the profit and loss statement and balance sheet. Compare significant movements with the prior period or budget. Write down the reasons you understand and assign an owner to unexplained changes. Agree on next actions before moving on.' },
        { title: '6. Keep the routine usable', text: 'Record the completed date, reviewer, and outstanding items. Use appropriate permissions and protect finalized periods according to your agreed workflow. Adjust the checklist when you discover a recurring gap.' }
      ],
      closing: 'Your checklist should fit your accounts, reporting needs, and adviser requirements. The goal is a consistent process that leaves your team with fewer unanswered questions.'
    }
  };
  $$('[data-article]').forEach(button => button.addEventListener('click', () => {
    const article = articles[button.dataset.article];
    if (!article) return;
    showDialog(() => {
      heading(article.category, article.title);
      content.append(el('p', article.intro));
      article.sections.forEach(section => {
        content.append(el('h3', section.title));
        if (section.text) content.append(el('p', section.text));
        if (section.items) content.append(list(section.items));
      });
      content.append(el('p', article.closing), el('p', 'General educational information. Your accounting method, business circumstances, and professional adviser’s requirements determine the right approach for you.'));
      const actions = el('div', undefined, 'dialog-actions');
      actions.append(action('Discuss your accounting needs', () => chooseService(null)));
      content.append(actions);
    });
  }));

  function toast(message) {
    const node = $('#toast');
    clearTimeout(toastTimer);
    node.textContent = message;
    node.classList.add('visible');
    toastTimer = setTimeout(() => node.classList.remove('visible'), 4500);
  }

  async function copyText(text, button) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(text);
      button.textContent = 'Inquiry copied';
      toast('Inquiry copied. Paste it into an email to support@nikharaglobal.com.');
    } catch {
      let field = $('#inquiry-copy-fallback', content);
      if (!field) {
        const label = el('label', 'Copy your inquiry from this field:');
        field = el('textarea');
        field.id = 'inquiry-copy-fallback';
        field.readOnly = true;
        field.rows = 12;
        field.setAttribute('aria-label', 'Prepared inquiry to copy');
        field.value = text;
        label.append(field);
        content.append(label);
      }
      field.focus();
      field.select();
      toast('Select and copy the inquiry, then paste it into your email app.');
    }
  }

  $('#contact-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const value = key => String(data.get(key) || '').trim();
    const subject = `Accounting inquiry: ${value('service')}`;
    const body = [
      'Hello Nikhara Global,', '', 'I would like to discuss accounting support for my business.', '',
      `Name: ${value('name')}`, `Work email: ${value('email')}`, `Company: ${value('company') || 'Not provided'}`,
      `Service: ${value('service')}`, '', 'About our needs:', value('message') || 'I would like help defining the right scope.', '',
      'Please contact me using the work email above.'
    ].join('\n');
    const mailto = `mailto:support@nikharaglobal.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const copy = `To: support@nikharaglobal.com\nSubject: ${subject}\n\n${body}`;
    showDialog(() => {
      heading('YOUR INQUIRY IS READY', 'One last step: send your email.');
      content.append(el('p', 'Your inquiry has been prepared, but it has not been sent. Choose “Open email app,” review the message, and send it from your email account. If you use webmail or no email app opens, copy the inquiry and paste it into a new message to support@nikharaglobal.com.'));
      const preview = el('div', undefined, 'inquiry-preview');
      preview.append(el('h3', 'Prepared message'), el('p', `To: support@nikharaglobal.com`), el('p', `Subject: ${subject}`));
      const bodyPreview = el('p', body);
      bodyPreview.style.whiteSpace = 'pre-wrap';
      preview.append(bodyPreview);
      const actions = el('div', undefined, 'dialog-actions');
      const openEmail = el('a', 'Open email app', 'button button-navy');
      openEmail.href = mailto;
      const copyButton = action('Copy inquiry', () => copyText(copy, copyButton), true);
      actions.append(openEmail, copyButton);
      content.append(preview, actions, el('p', 'This site does not submit or store your inquiry on a server. The message is sent only when you send it through your email provider.'));
    });
  });

  const policies = {
    privacy: {
      title: 'Privacy',
      blocks: [
        ['Your inquiry stays in your browser until you send it', 'The contact form prepares an email on your device. It does not submit your information to a website database or mailing list. The prepared message includes the details you enter. You decide whether to send it through your email provider. Please do not include passwords, banking details, or confidential financial records.'],
        ['Email correspondence', 'If you email support@nikharaglobal.com, your email provider and our email provider process that message. We use the information you provide to respond to your inquiry and discuss the services you request. You can contact the same address with a question about your correspondence or to request its deletion, subject to applicable recordkeeping requirements.'],
        ['Cookies, analytics, and external services', 'This website’s code does not use advertising trackers, analytics scripts, or browser storage to save your form entries. Fonts are requested from Google Fonts, which receives connection information such as your IP address. The hosting provider may also process connection information and security logs under its own policies. Email links rely on your chosen email application or provider.'],
        ['Before sharing business records', 'An initial inquiry is not a secure document portal. Access, confidentiality requirements, and the appropriate method for sharing business records are agreed separately before service delivery.']
      ]
    },
    terms: {
      title: 'Website Terms',
      blocks: [
        ['About this website', 'This website introduces the accounting support services of Nikhara Global. Its content is general information and an invitation to discuss a service scope. Reading this website or sending an inquiry does not establish a client engagement.'],
        ['Services and responsibilities', 'Fees, deliverables, timelines, access permissions, confidentiality requirements, and responsibilities are defined in a separate written agreement. Your business retains the approvals and decisions assigned to it in that agreement. Website descriptions do not guarantee particular financial results.'],
        ['Educational resources', 'Articles and insights are general educational information. They are not individualized tax, legal, investment, audit, or assurance advice. Consult an appropriately qualified adviser about requirements that apply to your business.'],
        ['Software names and website availability', 'QuickBooks, Sage, Xero, and Zoho Books are the property of their respective owners. Mentioning them does not imply partnership, endorsement, or certification. Software suitability and editions are confirmed during discovery. Website and email availability depend on the relevant service providers.'],
        ['Questions', 'For questions about the website or a proposed engagement, contact support@nikharaglobal.com.']
      ]
    }
  };
  $$('[data-policy]').forEach(button => button.addEventListener('click', () => {
    const policy = policies[button.dataset.policy];
    if (!policy) return;
    showDialog(() => {
      heading('NIKHARA GLOBAL', policy.title);
      policy.blocks.forEach(([title, text]) => content.append(el('h3', title), el('p', text)));
    });
  }));

  $('#copyright-year').textContent = String(new Date().getFullYear());
})();
