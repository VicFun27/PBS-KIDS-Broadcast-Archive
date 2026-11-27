const scheduleDate = document.querySelector('#schedule-date');
const archiveStart = '1999-09-06';

const nationalPrograms = [
  ['6:00 AM', 'Sesame Street', 'Classic', false],
  ['6:30 AM', 'Arthur', 'Series', false],
  ['7:00 AM', 'Dragon Tales', 'Series', false],
  ['7:30 AM', 'Between the Lions', 'Series', true],
  ['8:00 AM', 'Caillou', 'Series', false],
  ['8:30 AM', 'Clifford the Big Red Dog', 'Series', true],
  ['9:00 AM', 'Reading Rainbow', 'Series', false]
];

const channel247Programs = [
  ['12:00 AM', 'Nighttime Encores', 'PBS KIDS 24/7'],
  ['6:00 AM', 'Morning Schedule', 'PBS KIDS 24/7'],
  ['12:00 PM', 'Afternoon Schedule', 'PBS KIDS 24/7'],
  ['6:00 PM', 'Family Schedule', 'PBS KIDS 24/7'],
  ['9:00 PM', 'Evening Encores', 'PBS KIDS 24/7']
];

function todayOrArchiveStart() {
  const today = new Date();
  const todayString = today.toISOString().split('T')[0];
  return todayString < archiveStart ? archiveStart : todayString;
}

scheduleDate.min = archiveStart;
scheduleDate.value = archiveStart;

function formatDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  }).format(date);
}

function getNationalSchedule(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  const weekend = date.getDay() === 0 || date.getDay() === 6;
  if (weekend) {
    return nationalPrograms.map(([time, title, type, featured], index) => [
      time,
      index === 2 ? 'Family Movie Special' : title,
      type,
      featured
    ]);
  }
  return nationalPrograms;
}

function getLocalSchedule(station) {
  const offsets = {
    WGBH: ['6:30 AM', 'Boston'], WNET: ['7:00 AM', 'New York'],
    WETA: ['6:00 AM', 'Washington'], KQED: ['7:30 AM', 'San Francisco'],
    KUHT: ['6:30 AM', 'Houston']
  };
  const [start, market] = offsets[station] || offsets.WGBH;
  return [
    [start, 'Local Morning Break', market, false],
    ['7:00 AM', 'Kids Learn', market, false],
    ['7:30 AM', 'Arthur', market, false],
    ['8:00 AM', 'Wild Kratts', market, true],
    ['8:30 AM', 'Daniel Tiger’s Neighborhood', market, true],
    ['9:00 AM', 'Local Community Feature', market, false]
  ];
}

function scheduleMarkup(rows, withType = true) {
  return rows.map(([time, title, type, featured]) => `
    <article class="schedule-row${featured ? ' featured' : ''}">
      <time class="schedule-time">${time}</time>
      <div class="schedule-program">
        <strong>${title}</strong>
        ${withType ? `<span>${type}</span>` : ''}
      </div>
    </article>
  `).join('');
}

function updateSchedule() {
  const date = scheduleDate.value;
  if (!date) return;

  const dateLabel = formatDate(date);
  document.querySelector('#national-date').textContent = dateLabel;
  document.querySelector('#local-date').textContent = dateLabel;
  document.querySelector('#247-date').textContent = dateLabel;

  document.querySelector('#national-schedule').innerHTML = scheduleMarkup(getNationalSchedule(date));
  document.querySelector('#247-schedule').innerHTML = scheduleMarkup(
    channel247Programs.map(([time, title, type]) => [time, title, type, title === 'Morning Schedule']),
    true
  );

  const station = document.querySelector('#station-select').value;
  document.querySelector('#local-schedule').innerHTML = scheduleMarkup(getLocalSchedule(station));
}

scheduleDate.addEventListener('change', updateSchedule);
document.querySelector('#station-select').addEventListener('change', updateSchedule);

document.querySelector('#previous-day').addEventListener('click', () => {
  const date = new Date(`${scheduleDate.value}T12:00:00`);
  date.setDate(date.getDate() - 1);
  const previous = date.toISOString().split('T')[0];
  if (previous >= archiveStart) {
    scheduleDate.value = previous;
    updateSchedule();
  }
});

document.querySelector('#next-day').addEventListener('click', () => {
  const date = new Date(`${scheduleDate.value}T12:00:00`);
  date.setDate(date.getDate() + 1);
  scheduleDate.value = date.toISOString().split('T')[0];
  updateSchedule();
});

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(item => {
      item.classList.remove('active');
      item.setAttribute('aria-selected', 'false');
    });
    document.querySelectorAll('.panel').forEach(panel => {
      panel.classList.remove('active');
      panel.hidden = true;
    });

    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    const panel = document.querySelector(`#panel-${tab.dataset.panel}`);
    panel.classList.add('active');
    panel.hidden = false;
  });
});

const menuButton = document.querySelector('.menu-button');
menuButton.addEventListener('click', () => {
  const nav = document.querySelector('.main-nav');
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

updateSchedule();
