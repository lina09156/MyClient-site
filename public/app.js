const API='/api/';
let S={business:{name:'',address:'',cover:''},services:[],masters:[],products:[],slots:[],appointments:[]};
let admin=false;
let currentUser=JSON.parse(sessionStorage.getItem('MyClient-user')||'null');
let bookState={step:1,services:[],masterId:null,date:null,time:null,slotId:null,name:'',phone:'',email:'',apptId:null,apptData:null,productsWanted:[]};
let calCurrent=new Date();
let selDate=new Date().toISOString().slice(0,10);
let darkMode=localStorage.getItem('MyClient-dark')==='1';

async function api(action,data){
  const opt={method:'POST',headers:{'Content-Type':'application/json'}};
  if(data!==undefined)opt.body=JSON.stringify(data);
  const r=await fetch(API+action,opt);
  return r.json();
}
async function loadState(){
  try{
    if(location.hash.startsWith('#/admin')&&!currentUser){
      go('#/login');return;
    }
    const hash=location.hash;
    const uMatch=hash.match(/\?u=([^&]+)/)||(location.search||'').match(/u=([^&]+)/);
    const bookUser=uMatch?uMatch[1]:null;
    const uid=currentUser?currentUser.id:(bookUser||null);
    const r=await fetch(API+'state'+(uid?'?user_id='+uid:''));
    S=await r.json();
  }catch(e){console.error(e)}
}
function go(h){location.hash=h;window.scrollTo(0,0)}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function fmt(n){return (n||0).toLocaleString('ru-RU')}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function initials(n){if(!n)return'?';const p=n.trim().split(/\s+/);return((p[0]||'')[0]||'')+((p[1]||'')[0]||'')}
function applyTheme(){if(darkMode)document.body.classList.add('dark');else document.body.classList.remove('dark')}
function toggleTheme(){darkMode=!darkMode;localStorage.setItem('MyClient-dark',darkMode?'1':'0');applyTheme();render()}

const I={
  home:'<svg class="icon" viewBox="0 0 24 24"><path d="M3 12l9-9 9 9M5 10v10h14V10"/></svg>',
  cal:'<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  clock:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  users:'<svg class="icon" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M15 20c0-2 2-3.5 4-3.5"/></svg>',
  list:'<svg class="icon" viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  box:'<svg class="icon" viewBox="0 0 24 24"><path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/></svg>',
  image:'<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
  star:'<svg class="icon" viewBox="0 0 24 24"><path d="M12 2l3 7 7 .5-5 5 1.5 7L12 18l-6.5 3.5L7 14.5 2 9.5l7-.5z"/></svg>',
  money:'<svg class="icon" viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/></svg>',
  chart:'<svg class="icon" viewBox="0 0 24 24"><path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="6"/><rect x="12" y="7" width="3" height="10"/><rect x="17" y="13" width="3" height="4"/></svg>',
  globe:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
  bell:'<svg class="icon" viewBox="0 0 24 24"><path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 7h18s-3 0-3-7"/><path d="M10 21a2 2 0 004 0"/></svg>',
  moon:'<svg class="icon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z"/></svg>',
  sun:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
  plus:'<svg class="icon" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  close:'<svg class="icon" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>',
  chat:'<svg class="icon-lg" viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 01-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1121 11.5z"/></svg>',
  check:'<svg class="icon" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>',
  arrowR:'<svg class="icon" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  arrowL:'<svg class="icon" viewBox="0 0 24 24"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
  search:'<svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></svg>',
  pin:'<svg class="icon-sm" viewBox="0 0 24 24"><path d="M12 21s-7-5.5-7-12a7 7 0 0114 0c0 6.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  bldg:'<svg class="icon-sm" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01"/></svg>',
  gift:'<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/></svg>',
  cam:'<svg class="icon" viewBox="0 0 24 24"><path d="M3 7h4l2-2h6l2 2h4v13H3z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  trash:'<svg class="icon" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
  mail:'<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  phone:'<svg class="icon" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3-8.7A2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.3 1.8.6 2.7a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.4-1.1a2 2 0 012.1-.5c.9.3 1.8.5 2.7.6a2 2 0 011.7 2z"/></svg>',
  settings:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
  team:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="7" r="3"/><path d="M5 21c0-3.5 3-6 7-6s7 2.5 7 6"/></svg>',
  logout:'<svg class="icon" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  eye:'<svg class="icon" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff:'<svg class="icon" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><path d="M1 1l22 22"/></svg>'
};

const LOGO='<svg viewBox="0 0 32 32"><svg x="0" y="0" width="100%" height="100%" viewBox="0 0 32 32"><path fill="#E30613" d="M16 28.1 5.2 17.7C-1 11.6 3.5 4 9.9 4c2.6 0 4.7 1.3 6.1 3.5C17.4 5.3 19.5 4 22.1 4c6.4 0 10.9 7.6 4.7 13.7Z"/></svg></svg>';

function ripple(e){
  const t=e.target.closest('.btn,.nav-item,.svc-card,.master-pick,.slot-btn,.date-card,.cal-day,.topbar-icon,.landing-menu a,.sidebar-social a,.tab');
  if(!t)return;
  if(window.getComputedStyle(t).position==='static')t.style.position='relative';
  const c=document.createElement('span');
  c.className='ripple';
  const r=t.getBoundingClientRect();
  const sz=Math.max(r.width,r.height);
  c.style.width=c.style.height=sz+'px';
  c.style.left=(e.clientX-r.left-sz/2)+'px';
  c.style.top=(e.clientY-r.top-sz/2)+'px';
  t.appendChild(c);
  setTimeout(()=>c.remove(),600);
}
document.addEventListener('click',ripple,true);

function scrollTo(id){
  const el=document.getElementById(id);
  if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
}

function render(){
  applyTheme();
  const h=location.hash||'#/';
  const app=document.getElementById('app');
  let html='';
  if(h.startsWith('#/admin'))html=renderAdmin(h);
  else if(h.startsWith('#/book'))html=renderBook(h);
  else if(h.startsWith('#/register'))html=renderRegister(h);
  else if(h.startsWith('#/login'))html=renderLogin(h);
  else html=renderLanding();
  app.innerHTML=html;
  afterRender();
}
window.addEventListener('hashchange',render);

function afterRender(){
  if(location.hash==''||location.hash=='#/'){setTimeout(setupLandingAnimations,100);}
  $$('.burger').forEach(b=>b.onclick=()=>{const sb=document.querySelector('.sidebar');if(sb){sb.classList.add('open');document.querySelector('.menu-backdrop')?.classList.add('open')}});
  const bd=document.querySelector('.menu-backdrop');
  if(bd)bd.onclick=()=>{document.querySelector('.sidebar')?.classList.remove('open');bd.classList.remove('open')};
  const lp=document.getElementById('lp');
  if(lp)lp.focus();
}

function $$(s,p){return [...(p||document).querySelectorAll(s)]}

function scrollToSection(id){
  const el=document.getElementById(id);
  if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
}

function setupLandingAnimations(){
  const observer=new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting)entry.target.classList.add('animated');
    });
  },{threshold:0.1,rootMargin:'0px 0px -50px 0px'});
  document.querySelectorAll('.animate-in').forEach(el=>observer.observe(el));
}

function renderLanding(){
  const features=[
    {n:'01',icon:'\u{1F4C5}',title:'Онлайн-запись 24/7',desc:'Клиенты записываются сами через удобную форму — без звонков и мессенджеров. Доступно в любое время'},
    {n:'02',icon:'\u{1F514}',title:'Push-уведомления',desc:'Клиент получает напоминание за 3 дня до визита. Администратор видит новые записи сразу'},
    {n:'03',icon:'\u{1F4C7}',title:'Напоминания на Email',desc:'Клиент получает напоминание на Gmail — бесплатно, без паролей и сторонних сервисов'},
    {n:'04',icon:'\u{1F465}',title:'Клиентская база',desc:'История визитов, контакты и услуги каждого клиента в одном профиле. Всё под рукой'},
    {n:'05',icon:'\u{1F5D3}',title:'Расписание мастеров',desc:'Календарь с записями по дням. Загрузка, свободные слоты и переносы — всё видно сразу'},
    {n:'06',icon:'\u{1F4CA}',title:'Аналитика и статистика',desc:'Записи сегодня, клиенты за месяц, выручка и конверсия — в понятных цифрах'},
    {n:'07',icon:'\u{1F310}',title:'Публичная страница записи',desc:'Готовая страница по вашей ссылке: услуги, мастера, свободные слоты. Отправьте клиентам — и они запишутся'},
    {n:'08',icon:'\u{1F4F7}',title:'Фото мастеров и товаров',desc:'Загружайте фото мастеров и товаров с компьютера или телефона. Клиенты видят, к кому записываются'},
    {n:'09',icon:'\u{1F6D2}',title:'Каталог товаров',desc:'Клиент может выбрать товары к покупке при записи. Мастер видит, что подготовить к визиту'},
    {n:'10',icon:'\u{1F313}',title:'Тёмная и светлая тема',desc:'Переключайте оформление одним нажатием. Комфортно работать в любое время суток'},
    {n:'11',icon:'\u{1F4F1}',title:'Адаптивность для телефонов',desc:'Сайт работает на компьютере и телефоне. Клиенты записываются с любого устройства'}
  ];

  const segments=[
    {img:'/images/segment-barbershop.png',title:'Барбершопы и парикмахерские',desc:'Держите запись стабильной, чтобы команда была загружена, а клиентам было легко вернуться'},
    {img:'/images/segment-salon.png',title:'Салоны красоты',desc:'Контролируйте смены, плотность записи и путь клиента от первого визита до повторного'},
    {img:'/images/segment-cosmetology.png',title:'Косметология и ногтевые студии',desc:'Организуйте нескольких специалистов и услуги в одном расписании без перегруза'},
    {img:'/images/segment-masters.png',title:'Частные мастера и самозанятые',desc:'Запускайте онлайн-запись и клиентскую базу без сложного внедрения — бесплатно'}
  ];

  const faqs=[
    {q:'Сколько стоит использование?',a:'Полностью бесплатно. Это дипломный проект — все функции доступны без ограничений и без оплаты.'},
    {q:'Как быстро можно запустить онлайн-запись?',a:'Около 15 минут. Зарегистрируйтесь, добавьте услуги, мастеров и расписание — отправьте клиентам ссылку.'},
    {q:'Подойдёт ли система для одного мастера?',a:'Да, идеально. Каждый мастер регистрируется отдельно и видит только свои данные — услуги, записи, клиентов.'},
    {q:'Можно ли работать нескольким мастерам?',a:'Да. Каждый мастер создаёт свой аккаунт со своими услугами и расписанием. Клиенты выбирают мастера на странице записи.'},
    {q:'Как приходят напоминания?',a:'Клиент получает напоминание на Email (через Gmail) и push-уведомление за 3 дня до визита. Бесплатно, без паролей.'},
    {q:'Можно ли загружать фото мастеров?',a:'Да, в разделе «Мастера» можно загрузить фото с компьютера или из галереи телефона. Фото видят клиенты при записи.'},
    {q:'Работает ли сайт на телефоне?',a:'Да, сайт полностью адаптивен. Клиенты записываются с телефона, администраторы управляют записями с компьютера или телефона.'},
    {q:'Нужно ли устанавливать приложение?',a:'Нет. Сайт работает в браузере — на компьютере, телефоне или планшете. Ничего устанавливать не нужно.'}
  ];

  return `<div class="lp-page">
    <nav class="lp-nav">
      <div class="lp-logo">${LOGO}MyClient</div>
      <div class="lp-menu">
        <a onclick="scrollToSection('features')">Возможности</a>
        <a onclick="scrollToSection('segments')">Для кого</a>
        <a onclick="scrollToSection('faq')">FAQ</a>
      </div>
      <div class="lp-cta">
        <button class="btn lp-ghost btn-sm" onclick="go('#/book')">Записаться</button>
        <button class="btn lp-ghost btn-sm" onclick="go('#/login')">Войти</button>
        <button class="btn btn-sm" onclick="go('#/register')">Зарегистрироваться</button>
      </div>
    </nav>

    <section class="lp-hero">
      <div class="lp-hero-content">
        <div class="lp-hero-left">
          <div class="lp-hero-badge">Бесплатная CRM для онлайн-записи</div>
          <h1>Вся работа с записью и клиентами в одной системе</h1>
          <p>MyClient помогает салонам, студиям и мастерам принимать онлайн-запись, отправлять напоминания и держать всю клиентскую базу под контролем</p>
          <div class="lp-hero-btns">
            <button class="btn btn-lg" onclick="go('#/register')">Зарегистрироваться</button>
            <button class="btn btn-ghost btn-lg" onclick="go('#/book')">Записаться на приём</button>
            <button class="btn btn-ghost btn-lg" onclick="go('#/login')">Войти в аккаунт</button>
          </div>
          <div class="lp-hero-stats">
            <div class="lp-stat"><div class="lp-stat-val">24/7</div><div class="lp-stat-lbl">онлайн-запись без звонков</div></div>
            <div class="lp-stat"><div class="lp-stat-val">~15 мин</div><div class="lp-stat-lbl">до первой записи от клиента</div></div>
            <div class="lp-stat"><div class="lp-stat-val">100%</div><div class="lp-stat-lbl">бесплатно, без ограничений</div></div>
            <div class="lp-stat"><div class="lp-stat-val">\u00d73</div><div class="lp-stat-lbl">меньше пропущенных визитов</div></div>
          </div>
        </div>
        <div class="lp-hero-right">
          <div class="lp-hero-video">
            <video autoplay loop muted playsinline>
              <source src="/video/hero.webm" type="video/webm">
              <source src="/video/hero.mp4" type="video/mp4">
            </video>
            <div class="lp-hero-video-placeholder">📹 Положите видео в папку video/hero.webm</div>
          </div>
        </div>
      </div>
    </section>

    <section class="lp-section" id="features">
      <div class="lp-section-title">Всё что нужно — уже внутри</div>
      <div class="lp-section-sub">Запись, клиенты, расписание, товары и аналитика — всё в одном месте вместо мессенджеров, таблиц и разных приложений</div>
      <div class="lp-features-grid">
        ${features.map((f,i)=>`<div class="lp-feature animate-in" style="transition-delay:${i*50}ms">
          <div class="lp-feature-num">${f.n}</div>
          <div class="lp-feature-icon">${f.icon}</div>
          <h3>${f.title}</h3>
          <p>${f.desc}</p>
        </div>`).join('')}
      </div>
    </section>

    <section class="lp-segments" id="segments">
      <div class="lp-section-title">MyClient помогает достичь любых бизнес-целей</div>
      <div class="lp-section-sub">Частный мастер или сеть салонов — одинаково хорошо работает в обоих случаях</div>
      <div class="lp-segments-grid">
        ${segments.map((s,i)=>`<div class="lp-segment animate-in" style="transition-delay:${i*80}ms">
          <div class="lp-segment-img"><img src="${s.img}" style="width:100%;height:100%;object-fit:cover" alt="${esc(s.title)}"></div>
          <div class="lp-segment-body">
            <h3>${s.title}</h3>
            <p>${s.desc}</p>
          </div>
        </div>`).join('')}
      </div>
      <div style="text-align:center;margin-top:24px;color:#999;font-size:14px">Подходит любой сфере, где клиенты записываются на приём — бьюти, медицина, образование, ремонт, консультации</div>
    </section>

    <section class="lp-section">
      <div class="lp-section-title">Включите онлайн-запись за 15 минут</div>
      <div class="lp-section-sub">Зарегистрируйтесь, добавьте услуги и расписание — отправьте клиентам ссылку. Без сложного внедрения</div>
      <div class="lp-setup-grid">
        <div class="lp-setup-card animate-in" style="transition-delay:0ms">
          <div class="ico">${I.globe}</div>
          <h3>Публичная страница записи</h3>
          <p>Услуги, мастера, свободные слоты — клиент записывается сам, без звонка администратору</p>
        </div>
        <div class="lp-setup-card animate-in" style="transition-delay:100ms">
          <div class="ico">${I.users}</div>
          <h3>Клиентская база</h3>
          <p>История визитов, контакты и услуги каждого клиента — всё в одном профиле</p>
        </div>
        <div class="lp-setup-card animate-in" style="transition-delay:200ms">
          <div class="ico">${I.chart}</div>
          <h3>Аналитика без догадок</h3>
          <p>Записи, выручка, конверсия — в реальных цифрах, а не ощущениях</p>
        </div>
      </div>
    </section>

    <section class="lp-preview">
      <div class="lp-section-title">Посмотрите как это выглядит</div>
      <div class="lp-section-sub">Простой интерфейс, в котором разберётся и владелец, и мастер</div>
      <div class="lp-preview-img"><img src="/images/interface.png" alt="Интерфейс MyClient" style="width:100%;height:100%;object-fit:cover"></div>
    </section>

    <section class="lp-section" id="faq">
      <div class="lp-section-title">Частые вопросы</div>
      <div class="lp-section-sub">Если не нашли ответ — напишите нам в чат поддержки</div>
      <div class="lp-faq-list">
        ${faqs.map(f=>`<details class="lp-faq-item"><summary>${f.q}</summary><div class="lp-faq-ans">${f.a}</div></details>`).join('')}
      </div>
    </section>

    <section class="lp-cta-section">
      <h2>Ваши клиенты уже ищут запись онлайн</h2>
      <p style="color:rgba(255,255,255,.9);margin-bottom:24px;font-size:16px">Подключите MyClient за 15 минут — и принимайте записи 24/7 без звонков и мессенджеров. Бесплатно</p>
      <div class="lp-hero-btns">
        <button class="btn btn-lg" onclick="go('#/register')">Зарегистрироваться</button>
        <button class="btn btn-lg" style="background:#fff;color:#E30613" onclick="go('#/book')">Записаться на приём</button>
      </div>
    </section>

    <footer class="lp-footer">
      <div class="lp-footer-contacts">
        Чат поддержки — ответим в течение часа<br>
        alin4in@gmail.com — общие вопросы
      </div>
      <div class="lp-footer-links">
        <a onclick="scrollToSection('features')">Возможности</a>
        <a onclick="scrollToSection('segments')">Для кого</a>
        <a onclick="scrollToSection('faq')">Частые вопросы</a>
        <a onclick="go('#/book')" style="color:#fb7185;font-weight:600">Записаться на приём</a>
        <a onclick="go('#/register')">Регистрация</a>
      </div>
      <div class="lp-footer-legal">
        © 2026 MyClient · Дипломный проект
      </div>
    </footer>
  </div>`;
}

function pwField(id,label,val,placeholder){
  return `<div class="field"><label>${label} <span class="req">*</span></label>
  <div class="pw-wrap"><input class="input" id="${id}" type="password" value="${esc(val)}" placeholder="${placeholder||''}">
  <button type="button" class="pw-eye" onclick="togglePw('${id}',this)">${I.eye}</button></div></div>`;
}
function togglePw(id,btn){
  const inp=document.getElementById(id);
  if(inp.type==='password'){inp.type='text';btn.innerHTML=I.eyeOff}
  else{inp.type='password';btn.innerHTML=I.eye}
}

function renderLogin(){
  return `<div class="auth">
    <div class="auth-logo-top">${LOGO}MyClient</div>
    <div class="auth-card">
      <h2>Вход для администратора</h2>
      <div class="sub">Введите ваши данные для входа</div>
      <div class="field"><label>Email <span class="req">*</span></label><input class="input" id="le-email" type="email" value="${currentUser?esc(currentUser.email):''}" placeholder="you@gmail.com"></div>
      ${pwField('lp','Пароль','','')}
      <button class="btn btn-block btn-lg" onclick="doLogin()">Войти</button>
      <div class="auth-foot">Нет аккаунта? <a href="#/register" onclick="go('#/register')">Зарегистрироваться</a></div>
      <div class="auth-foot"><a href="#/book" onclick="go('#/book')">Я клиент — хочу записаться →</a></div>
    </div>
  </div>`;
}
async function doLogin(){
  const email=document.getElementById('le-email')?document.getElementById('le-email').value:'';
  const password=document.getElementById('lp').value;
  if(!email||!password){alert('Введите email и пароль');return}
  const r=await api('login',{email,password});
  if(r.error){alert(r.error);return}
  currentUser=r;
  sessionStorage.setItem('MyClient-user',JSON.stringify(currentUser));
  admin=true;
  await loadState();
  go('#/admin');
}

function renderRegister(){
  const step=(location.hash.match(/\/register\/(\d+)/)||[])[1]||1;
  const seg=Array(4).fill(0).map((_,i)=>`<div class="seg ${i<step?'on':''}"></div>`).join('');
  const titles=['Расскажите о бизнесе','Ваши данные для входа','Подтвердите телефон','Готово'];
  const descs=['основная информация','создание аккаунта','для входа по звонку','аккаунт активен'];
  let body='';
  if(step==1){
    body=`<div class="field"><label>Название <span class="req">*</span></label><input class="input" id="r-name" placeholder="Салон красоты"></div>
    <div class="field"><label>Адрес страницы онлайн-записи <span class="muted">— необязательно</span></label><div class="flex aic" style="gap:0"><span class="muted" style="padding:11px 12px;background:#f3f4f6;border:1px solid var(--border);border-radius:10px 0 0 10px">MyClient.app/b/</span><input class="input" id="r-slug" style="border-radius:0 10px 10px 0" placeholder="moi-salon"></div></div>
    <div class="field"><label>Описание <span class="muted">— необязательно</span></label><textarea class="input" id="r-desc" rows="2" placeholder="Пара слов о вашем заведении..."></textarea></div>
    <div class="field"><label>Тип бизнеса</label><select class="input" id="r-type"><option>Выберите тип</option><option>Барбершоп / Парикмахерская</option><option>Салон красоты</option><option>Маникюр / Педикюр</option><option>Массаж / СПА</option><option>Косметология</option><option>Другое</option></select></div>
    <div class="field"><label>Юридическая форма</label><select class="input" id="r-legal"><option>Выберите форму</option><option>Самозанятый</option><option>ИП</option><option>Организация</option><option>Другое</option></select></div>
    <button class="btn btn-block btn-lg" onclick="regStep1()">Далее →</button>`;
  }else if(step==2){
    body=`<div class="field"><label>Ваше имя <span class="req">*</span></label><input class="input" id="r-uname" placeholder="Иван Петров"></div>
    <div class="field"><label>Электронная почта <span class="req">*</span></label><input class="input" id="r-email" type="email" placeholder="alin4in@gmail.com"></div>
    ${pwField('r-pass','Пароль','','Минимум 8 символов')}
    <button class="btn btn-block btn-lg" onclick="regStep2()">Создать аккаунт →</button>
    <div class="auth-foot">Нажимая «Создать аккаунт», вы соглашаетесь с условиями использования.</div>`;
  }else if(step==3){
    body=`<div class="field"><label>Номер телефона <span class="req">*</span></label><input class="input" id="r-phone" placeholder="+7 (999) 123-45-67"></div>
    <button class="btn btn-block btn-lg" onclick="regStep3()">Продолжить →</button>
    <div class="auth-foot">Звонок бесплатный, даже в роуминге.</div>`;
  }else{
    body=`<div class="success"><div class="ico">${I.check}</div><h2>Готово!</h2><p>Аккаунт создан. Теперь добавьте мастеров, услуги и расписание — и клиенты смогут записываться.</p></div>
    <button class="btn btn-block btn-lg" onclick="admin=true;go('#/admin')">Перейти в панель →</button>`;
  }
  return `<div class="auth">
    <div class="auth-logo-top">${LOGO}MyClient</div>
    <div class="auth-card">
      <div class="auth-progress">${seg}</div>
      <h2>${titles[step-1]}</h2>
      <div class="sub">Шаг ${step} из 4 — ${descs[step-1]}</div>
      ${body}
      ${step>1&&step<4?`<button class="btn btn-text btn-block mt12" onclick="go('#/register/${step-1}')">← Назад</button>`:''}
    </div>
  </div>`;
}
async function regStep1(){
  const name=document.getElementById('r-name').value.trim();
  if(!name){alert('Введите название');return}
  sessionStorage.setItem('MyClient-biz-name',name);
  S.business.name=name;
  go('#/register/2');
}
async function regStep2(){
  const name=document.getElementById('r-uname').value.trim();
  const email=document.getElementById('r-email').value.trim();
  const password=document.getElementById('r-pass').value;
  if(!name||!email||!password){alert('Заполните все поля');return}
  if(password.length<4){alert('Пароль слишком короткий (минимум 4 символа)');return}
  const bizName=sessionStorage.getItem('MyClient-biz-name')||'';
  const r=await api('register',{name,email,password,business_name:bizName});
  if(r.error){alert(r.error);return}
  currentUser=r;
  sessionStorage.setItem('MyClient-user',JSON.stringify(currentUser));
  sessionStorage.removeItem('MyClient-biz-name');
  go('#/register/3');
}
async function regStep3(){go('#/register/4')}

const ADMIN_PAGES=[
  ['home','Главная',I.home],
  ['appointments','Записи',I.list],
  ['schedule','Расписание',I.cal],
  ['slots','Слоты времени',I.clock],
  ['masters','Мастера',I.image],
  ['services','Услуги',I.list],
  ['products','Товары',I.box],
  ['clients','Клиенты',I.users],
  ['settings','Настройки',I.settings]
];

function renderAdmin(hash){
  if(currentUser&&!admin){admin=true;}
  if(!admin){
    return `<div class="auth"><div class="auth-logo-top">${LOGO}MyClient</div><div class="auth-card"><h2>Вход</h2><div class="sub">Войдите как администратор</div><button class="btn btn-block btn-lg" onclick="go('#/login')">Перейти ко входу</button></div></div>`;
  }
  const page=(hash.match(/\/admin\/(\w+)/)||[])[1]||'home';
  const biz=S.business.name||'Ваш бизнес';
  const nav=ADMIN_PAGES.map(p=>`<div class="nav-item ${page==p[0]?'active':''}" onclick="go('#/admin/${p[0]}')">${p[2]}<span>${p[1]}</span>${p[3]?`<span class="badge badge-new">${p[3]}</span>`:''}</div>`).join('');
  let content='';
  if(page=='home')content=adminHome();
  else if(page=='appointments')content=adminAppointments();
  else if(page=='schedule')content=adminSchedule();
  else if(page=='masters')content=adminMasters();
  else if(page=='services')content=adminServices();
  else if(page=='products')content=adminProducts();
  else if(page=='slots')content=adminSlots();
  else if(page=='clients')content=adminClients();
  else if(page=='settings')content=adminSettings();
  const themeIcon=darkMode?I.sun:I.moon;
  return `<div class="admin">
    <div class="menu-backdrop"></div>
    <aside class="sidebar">
      <div class="sidebar-head">
        <div class="logo">${LOGO}MyClient</div>
        <div class="sidebar-biz"><div class="sidebar-biz-name">${esc(biz)}</div></div>
      </div>
      <div class="sidebar-sec">Основное</div>
      ${nav}
      <div class="sidebar-foot">
        <div class="sidebar-user"><div class="av">А</div><div><div class="nm">${esc(currentUser?currentUser.name:'Администратор')}</div><div class="rl">Руководитель</div></div></div>
        <button class="btn btn-text btn-block mt12" onclick="admin=false;currentUser=null;sessionStorage.removeItem('MyClient-user');go('#/')">${I.logout}<span>Выйти</span></button>
      </div>
    </aside>
    <div class="main">
      <div class="topbar">
        <button class="burger">☰</button>
        <div class="topbar-title">${ADMIN_PAGES.find(p=>p[0]==page)?ADMIN_PAGES.find(p=>p[0]==page)[1]:'Раздел'}</div><div style="font-size:12px;color:var(--muted);margin-left:12px;white-space:nowrap">${currentUser?esc(currentUser.name)+' ('+esc(currentUser.email)+')':''}</div>
        <div class="topbar-actions">
          <button class="topbar-icon" onclick="toggleTheme()">${themeIcon}</button>
          <button class="topbar-icon" onclick="alert('Уведомлений: '+S.appointments.length)">${I.bell}${S.appointments.length>0?`<span class="dot">${S.appointments.length}</span>`:''}</button>
          <button class="btn btn-sm" onclick="openNewAppt()">+ Новая запись</button>
        </div>
      </div>
      <div class="content">${content}</div>
    </div>
    <button class="fab" onclick="toggleChat()">${I.chat}</button>
    <div class="chat-widget" id="chat-widget" style="display:none">
      <div class="chat-widget-head">
        <div style="display:flex;align-items:center;gap:8px"><div style="width:8px;height:8px;border-radius:50%;background:#22c55e"></div><b>Поддержка</b></div>
        <button class="chat-close" onclick="toggleChat()">${I.close}</button>
      </div>
      <div class="chat-widget-body">
        <div class="chat-msg bot">Здравствуйте! Выберите вопрос ниже или прочитайте инструкцию</div>
        <div class="chat-quick"><button onclick="chatAnswer('howto')">📖 Инструкция для мастеров</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('addservice')">Как добавить услугу?</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('addmaster')">Как добавить мастера с фото?</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('addslot')">Как создать слоты времени?</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('addproduct')">Как добавить товар?</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('link')">Как получить ссылку для клиентов?</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('status')">Как поменять статус записи?</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('remind')">Как отправить напоминание клиенту?</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('theme')">Как включить тёмную тему?</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('data')">Видит ли другой мастер мои данные?</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('price')">Сколько стоит?</button></div>
        <div class="chat-quick"><button onclick="chatAnswer('email')">Как связаться?</button></div>
      </div>
      <div class="chat-widget-foot">alin4in@gmail.com</div>
    </div>
  </div>`;
}

function adminHome(){
  const today=new Date().toISOString().slice(0,10);
  const todayAppts=S.appointments.filter(a=>a.date==today);
  const clients=new Set(S.appointments.map(a=>a.client_phone)).size;
  const revenue=S.appointments.reduce((s,a)=>s+getPrice(a)+getProdPrice(a),0);
  return `<div class="stats">
    <div class="stat"><div class="ico" style="background:var(--red-bg);color:var(--accent-dd)">${I.cal}</div><div class="val">${todayAppts.length}</div><div class="lbl">Записей сегодня</div><div class="delta">за месяц: ${S.appointments.length}</div></div>
    <div class="stat"><div class="ico" style="background:var(--green-bg);color:var(--green)">${I.users}</div><div class="val">${clients}</div><div class="lbl">Клиентов</div><div class="delta">↑ ${clients} всего</div></div>
    <div class="stat"><div class="ico" style="background:var(--yellow-bg);color:var(--yellow)">${I.money}</div><div class="val">${fmt(revenue)} ₽</div><div class="lbl">Выручка за месяц</div><div class="delta">↑ 0%</div></div>
    <div class="stat"><div class="ico" style="background:var(--purple-bg);color:var(--purple)">${I.star}</div><div class="val">${S.slots.length?Math.round(S.appointments.length/S.slots.length*100):0}%</div><div class="lbl">Конверсия</div><div class="delta">${S.appointments.length} из ${S.slots.length} слотов</div></div>
  </div>
  <div class="card">
    <div class="tbl-head"><div class="h2">Записи сегодня</div><a href="#/admin/appointments" onclick="go('#/admin/appointments')" style="font-size:13px;font-weight:600">Все записи →</a></div>
    ${todayAppts.length?`<table class="tbl"><thead><tr><th>Время</th><th>Клиент</th><th>Услуга</th><th>Мастер</th><th>Статус</th></tr></thead><tbody>${todayAppts.map(a=>`<tr><td><b>${esc(a.time)}</b></td><td>${esc(a.client_name)}</td><td>${esc(svcName(a.service_id))}</td><td><div class="flex aic gap8">${masterAv(a.master_id)}<span>${esc(masterName(a.master_id))}</span></div></td><td><span class="badge badge-blue">${statusLabel(a.status)}</span></td></tr>`).join('')}</tbody></table>`:`<div class="empty">${S.slots.length?'Записей на сегодня нет.':'Создайте слоты времени, чтобы клиенты могли записаться.'}</div>`}
  </div>
  <div class="mt24"><div class="card">
    <div class="h2 mb12">Быстрые действия</div>
    <div class="row">
      <button class="btn btn-ghost" onclick="go('#/admin/masters')">+ Добавить мастера</button>
      <button class="btn btn-ghost" onclick="go('#/admin/services')">+ Добавить услугу</button>
      <button class="btn btn-ghost" onclick="go('#/admin/products')">+ Добавить товар</button>
      <button class="btn btn-ghost" onclick="go('#/admin/slots')">+ Создать слоты</button>
      <button class="btn btn-ghost" onclick="copyLink()">📋 Ссылка клиентам</button>
    </div>
  </div></div>`;
}
function copyLink(){const u=location.origin+'/#/book';navigator.clipboard?navigator.clipboard.writeText(u).then(()=>alert('Ссылка скопирована:\n'+u)):alert('Ссылка:\n'+u)}

function adminAppointments(){
  return `<div class="card mb16">
    <div class="filters">
      <input class="input" placeholder="🔍 Поиск по клиенту или услуге" oninput="filterAppt(this.value)">
      <select class="input"><option>Все мастера</option>${S.masters.map(m=>`<option>${esc(m.name)}</option>`).join('')}</select>
      <select class="input"><option>Все статусы</option><option>Новый</option><option>Выполнен</option><option>Отменён</option></select>
      <input class="input" type="date">
    </div>
  </div>
  <div class="tbl-wrap">
    <div class="tbl-head"><div class="h2">Записи <span class="muted">— ${S.appointments.length}</span></div>${S.appointments.filter(a=>a.client_email).length?`<button class="btn btn-ghost btn-sm" onclick="remindAll()">📧 Напомнить всем</button>`:''}</div>
    <div id="appt-list">
    ${S.appointments.length?`<table class="tbl" id="appt-tbl"><thead><tr><th>Дата и время</th><th>Клиент</th><th>Услуга</th><th>Мастер</th><th>Товары</th><th>Стоимость</th><th>Статус</th></tr></thead><tbody>${S.appointments.map(a=>apptRow(a)).join('')}</tbody></table>`:`<div class="empty">Пока нет записей. Клиенты увидят свободные слоты и смогут записаться по ссылке.</div>`}
    </div>
  </div>`;
}
function apptRow(a){
  const wanted=parseProductsWanted(a.products_wanted);
  const prodCell=wanted.length?wanted.map(pid=>{const p=S.products.find(x=>x.id==pid);if(!p)return'';return `<div style="font-size:12px;line-height:1.6"><span style="color:var(--green)">✓</span> ${esc(p.name)}</div>`}).join(''):'<span style="color:var(--muted);font-size:12px">— ничего</span>';
  const total=getPrice(a)+getProdPrice(a);
  return `<tr class="appt-row"><td><b>${formatDate(a.date)}</b><br><span class="muted">${esc(a.time)}</span></td><td><b>${esc(a.client_name)}</b><br><span class="muted">${esc(a.client_phone)}</span></td><td>${esc(svcName(a.service_id))}</td><td><div class="flex aic gap8">${masterAv(a.master_id)}<span>${esc(masterName(a.master_id))}</span></div></td><td>${prodCell}</td><td><b>${fmt(total)} ₽</b></td><td><div class="flex gap4" style="flex-wrap:wrap"><button class="btn btn-sm ${a.status=='new'?'btn-d':'btn-ghost'}" onclick="setStatus('${a.id}','new')" style="padding:4px 10px;font-size:11px">Новый</button><button class="btn btn-sm ${a.status=='done'?'btn-d':'btn-ghost'}" onclick="setStatus('${a.id}','done')" style="padding:4px 10px;font-size:11px;background:${a.status=='done'?'var(--green)':''}">Выполнен</button><button class="btn btn-sm ${a.status=='canceled'?'':'btn-ghost'}" onclick="setStatus('${a.id}','canceled')" style="padding:4px 10px;font-size:11px;background:${a.status=='canceled'?'var(--accent-dd)':''};color:${a.status=='canceled'?'#fff':''}">Отменён</button></div><button class="btn btn-ghost btn-sm" onclick="sendReminder('${a.id}')" style="margin-top:4px;width:100%;padding:4px 10px;font-size:11px">📧 Напомнить клиенту</button></td></tr>`;
}
async function setStatus(id,status){await api('status',{id,status});await loadState();render()}
function sendReminder(id){
  const a=S.appointments.find(x=>x.id==id);
  if(!a){alert('Запись не найдена');return}
  if(!a.client_email){alert('У клиента нет email');return}
  const svc=S.services.find(s=>s.id==a.service_id);
  const m=S.masters.find(x=>x.id==a.master_id);
  const subject='Напоминание о записи — MyClient';
  const body='Здравствуйте, '+a.client_name+'!\n\nНапоминаем о вашей записи:\n\nУслуга: '+(svc?svc.name:'')+'\nМастер: '+(m?m.name:'')+'\nДата: '+formatDate(a.date)+'\nВремя: '+a.time+'\n\nЖдём вас!\n\n— MyClient';
  const url='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(a.client_email)+'&su='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  window.open(url,'_blank');
}
function parseProductsWanted(pw){try{return JSON.parse(pw||'[]')}catch(e){return []}}
function remindAll(){
  const withEmail=S.appointments.filter(a=>a.client_email&&a.status!='canceled');
  if(!withEmail.length){alert('Нет записей с email для напоминания');return}
  if(!confirm('Отправить напоминания '+withEmail.length+' клиентам? Откроется Gmail для каждого.')){return}
  withEmail.forEach((a,i)=>setTimeout(()=>sendReminder(a.id),i*1500));
}
function filterAppt(q){
  q=q.toLowerCase();
  const rows=S.appointments.filter(a=>!q||a.client_name.toLowerCase().includes(q)||svcName(a.service_id).toLowerCase().includes(q));
  const list=document.getElementById('appt-list');
  if(!rows.length){list.innerHTML='<div class="empty">Ничего не найдено</div>';return}
  list.innerHTML=`<table class="tbl" id="appt-tbl"><thead><tr><th>Дата и время</th><th>Клиент</th><th>Услуга</th><th>Мастер</th><th>Товары</th><th>Стоимость</th><th>Статус</th></tr></thead><tbody>${rows.map(apptRow).join('')}</tbody></table>`;
}
function statusLabel(s){return {new:'Новый',done:'Выполнен',canceled:'Отменён',confirmed:'Подтверждён'}[s]||'Новый'}
function statusBadge(s){return {new:'badge-blue',done:'badge-green',canceled:'badge-red',confirmed:'badge-green'}[s]||'badge-blue'}

function adminSchedule(){
  const y=calCurrent.getFullYear(),m=calCurrent.getMonth();
  const first=new Date(y,m,1);
  const startDow=(first.getDay()+6)%7;
  const days=new Date(y,m+1,0).getDate();
  const today=new Date().toISOString().slice(0,10);
  const prevDays=new Date(y,m,0).getDate();
  let cells='';
  const dows=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  for(let i=0;i<startDow;i++){const pd=prevDays-startDow+i+1;cells+=`<div class="cal-day muted"><div>${pd}</div></div>`}
  for(let d=1;d<=days;d++){
    const ds=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isToday=ds==today;
    const hasAppt=S.appointments.some(a=>a.date==ds);
    const hasSlot=S.slots.some(s=>s.date==ds);
    cells+=`<div class="cal-day ${isToday?'today':''} ${ds==selDate?'sel':''} ${hasAppt||hasSlot?'has':''}" onclick="selScheduleDate('${ds}')"><div>${d}</div></div>`;
  }
  const dayAppts=S.appointments.filter(a=>a.date==selDate).sort((a,b)=>a.time<b.time?-1:1);
  const daySlots=S.slots.filter(s=>s.date==selDate);
  const dayTotal=dayAppts.reduce((s,a)=>s+getPrice(a),0);
  const mNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  const dName=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'][new Date(selDate+'T00:00').getDay()];
  const startH=7,endH=23;
  let labels='',lines='';
  for(let h=startH;h<=endH;h++){
    for(const mm of [0,30]){
      const t=`${String(h).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
      labels+=`<div class="tl-label">${t}</div>`;
      lines+=`<div class="tl-line"></div>`;
    }
  }
  const totalLines=(endH-startH+1)*2;
  const pxPerLine=30;
  const mastersOnDay=S.masters.filter(m=>dayAppts.some(a=>a.master_id==m.id)||daySlots.some(s=>s.master_id==m.id));
  const masterRows=mastersOnDay.length?mastersOnDay.map(m=>{
    const mAppts=dayAppts.filter(a=>a.master_id==m.id);
    const blocks=mAppts.map(a=>{
      const[h,mn]=a.time.split(':').map(Number);
      const top=((h-startH)*60+mn)/30*pxPerLine;
      const svc=S.services.find(s=>s.id==a.service_id);
      const dur=svc?svc.duration:30;
      const height=dur/30*pxPerLine-2;
      return `<div class="tl-appt" style="top:${top}px;height:${height}px" onclick="alert('${esc(a.client_name)} · ${esc(svcName(a.service_id))} · ${esc(a.time)}')">
        <div class="nm">${esc(a.client_name)}</div><div class="sv">${esc(svcName(a.service_id))}</div><div class="pr">${fmt(getPrice(a))} ₽</div>
      </div>`;
    }).join('')||'<div class="tl-empty">Нет записей</div>';
    return `<div class="sched-master-row">${masterAv(m.id)}<div class="nm">${esc(m.name)}</div><div class="cnt">${mAppts.length} записей</div></div>
    <div class="timeline"><div class="tl-grid" style="height:${totalLines*pxPerLine}px">
      <div class="tl-labels">${labels}</div>
      <div class="tl-lines">${lines}</div>
      ${blocks}
    </div></div>`;
  }).join(''):'<div class="tl-empty">На этот день нет мастеров и слотов. Создайте слоты в разделе «Слоты времени».</div>';
  return `<div class="sched-layout">
    <div class="sched-cal">
      <div class="cal-nav"><div class="mt">${mNames[m]} ${y}</div><div class="arrows"><button class="btn btn-ghost btn-sm" onclick="calPrev()">‹</button><button class="btn btn-ghost btn-sm" onclick="calToday()">Сегодня</button><button class="btn btn-ghost btn-sm" onclick="calNext()">›</button></div></div>
      <div class="cal-head">${dows.map(d=>`<div>${d}</div>`).join('')}</div>
      <div class="cal">${cells}</div>
      <div class="sched-cal-foot">
        <div class="row-item"><span class="muted">Шаг сетки</span><select class="input" style="width:auto;padding:4px 8px"><option>30 мин</option><option>15 мин</option><option>60 мин</option></select></div>
        <div class="row-item"><span>Итого за день</span><b>${fmt(dayTotal)} ₽</b></div>
        <div class="row-item"><span class="muted">Записей</span><b>${dayAppts.length}</b></div>
        <div class="row-item"><span class="muted">Свободных слотов</span><b>${daySlots.filter(s=>!s.booked).length}</b></div>
      </div>
    </div>
    <div class="sched-day">
      <div class="sched-day-head">
        <div class="sched-day-title">Расписание<div class="sub">${dName}, ${formatDate(selDate)}</div></div>
        <div class="flex gap8"><button class="btn btn-ghost btn-sm" onclick="schedPrev()">‹</button><button class="btn btn-ghost btn-sm" onclick="schedToday()">Сегодня</button><button class="btn btn-ghost btn-sm" onclick="schedNext()">›</button></div>
      </div>
      ${masterRows}
    </div>
  </div>`;
}
function selScheduleDate(d){selDate=d;render()}
function calPrev(){calCurrent.setMonth(calCurrent.getMonth()-1);render()}
function calNext(){calCurrent.setMonth(calCurrent.getMonth()+1);render()}
function calToday(){calCurrent=new Date();selDate=new Date().toISOString().slice(0,10);render()}
function schedPrev(){const d=new Date(selDate+'T00:00');d.setDate(d.getDate()-1);selDate=d.toISOString().slice(0,10);render()}
function schedNext(){const d=new Date(selDate+'T00:00');d.setDate(d.getDate()+1);selDate=d.toISOString().slice(0,10);render()}
function schedToday(){selDate=new Date().toISOString().slice(0,10);render()}

function adminMasters(){
  return `<div class="card mb16">
    <div class="flex jcb aic">
      <div><div class="h2">Мастера</div><div class="muted">${S.masters.length} мастеров</div></div>
      <button class="btn" onclick="openMasterModal()">+ Добавить мастера</button>
    </div>
  </div>
  ${S.masters.length?`<div class="master-grid">${S.masters.map(m=>`<div class="master-card">
    <div class="av">${m.photo?`<img src="${m.photo}">`:initials(m.name)}</div>
    <div class="nm">${esc(m.name)}</div>
    <div class="rl">${esc(m.role||'Мастер')}</div>
    <div class="meta"><span class="color-dot" style="background:${m.color||'#fb7185'}"></span>${S.appointments.filter(a=>a.master_id==m.id).length} записей</div>
    <div class="mt12 flex gap8"><button class="btn btn-ghost btn-sm" onclick="editMaster('${m.id}')">Изменить</button><button class="btn btn-text btn-sm" onclick="delMaster('${m.id}')" style="color:var(--accent-dd)">${I.trash}</button></div>
  </div>`).join('')}</div>`:`<div class="card"><div class="empty">Мастеров пока нет. Нажмите «Добавить мастера», чтобы загрузить фото и заполнить профиль.</div></div>`}`;
}
async function delMaster(id){if(!confirm('Удалить мастера?'))return;await api('master/delete',{id});await loadState();render()}

function openMasterModal(){
  const root=document.getElementById('modal-root');
  root.innerHTML=`<div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><h3>Новый мастер</h3><button class="modal-close" onclick="closeModal()">${I.close}</button></div>
      <div class="modal-body">
        <div class="tabs"><button class="tab active">Профиль</button><button class="tab" onclick="alert('Используйте раздел «Слоты времени»')">Расписание</button></div>
        <div class="photo-upload">
          <div class="photo-preview" id="mp-photo">?<div class="cam">${I.cam}</div></div>
          <div>
            <div class="h2">Фото мастера</div>
            <div class="muted mb12">Загрузите с компьютера или из галереи телефона</div>
            <label class="btn btn-ghost btn-sm upload-btn">${I.cam} Загрузить фото<input type="file" accept="image/*" onchange="readPhoto(this,'mp-photo','mp-photo-data')"></label>
            <input type="hidden" id="mp-photo-data">
          </div>
        </div>
        <div class="field"><label>Имя <span class="req">*</span></label><input class="input" id="mp-name" placeholder="Иван Иванов"></div>
        <div class="field"><label>Должность</label><input class="input" id="mp-role" placeholder="Барбер"></div>
        <div class="field"><label>Цвет</label><div class="flex aic gap12"><input type="color" id="mp-color" value="#fb7185" style="width:50px;height:38px;border:none;border-radius:8px;cursor:pointer;background:none"><input class="input" id="mp-color-hex" value="#fb7185" style="max-width:120px"></div></div>
        <div class="field"><label>О себе</label><textarea class="input" id="mp-bio" rows="3" placeholder="Краткая информация о мастере..."></textarea></div>
        <div class="field"><label class="flex aic gap8" style="display:flex;align-items:center;gap:10px;cursor:pointer"><input type="checkbox" checked style="width:18px;height:18px;accent-color:var(--accent-dd)"> Принимает онлайн-запись</label></div>
      </div>
      <div class="modal-foot"><button class="btn btn-text" onclick="closeModal()">Отмена</button><button class="btn" onclick="saveMaster()">Сохранить</button></div>
    </div>
  </div>`;
  document.getElementById('mp-color').oninput=e=>document.getElementById('mp-color-hex').value=e.target.value;
  document.getElementById('mp-color-hex').oninput=e=>{try{document.getElementById('mp-color').value=e.target.value}catch(_){}};
}
function readPhoto(input,previewId,dataId){
  const f=input.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{
    const p=document.getElementById(previewId);
    p.innerHTML=`<img src="${r.result}"><div class="cam">${I.cam}</div>`;
    document.getElementById(dataId).value=r.result;
  };
  r.readAsDataURL(f);
}
async function saveMaster(){
  const name=document.getElementById('mp-name').value.trim();
  if(!name){alert('Введите имя мастера');return}
  const m={name,role:document.getElementById('mp-role').value.trim(),color:document.getElementById('mp-color-hex').value,bio:document.getElementById('mp-bio').value.trim(),photo:document.getElementById('mp-photo-data').value};
  await api('master',{user_id:currentUser?currentUser.id:null,...m});
  closeModal();await loadState();render();
}
function editMaster(id){
  const m=S.masters.find(x=>x.id==id);
  if(!m){alert('Мастер не найден');return}
  const root=document.getElementById('modal-root');
  root.innerHTML=`<div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><h3>Редактировать мастера</h3><button class="modal-close" onclick="closeModal()">${I.close}</button></div>
      <div class="modal-body">
        <div class="photo-upload">
          <div class="photo-preview" id="mp-photo">${m.photo?`<img src="${m.photo}"><div class="cam">${I.cam}</div>`:'?<div class="cam">'+I.cam+'</div>'}</div>
          <div>
            <div class="h2">Фото мастера</div>
            <div class="muted mb12">Загрузите новое фото или оставьте текущее</div>
            <label class="btn btn-ghost btn-sm upload-btn">${I.cam} Загрузить фото<input type="file" accept="image/*" onchange="readPhoto(this,'mp-photo','mp-photo-data')"></label>
            <input type="hidden" id="mp-photo-data" value="${m.photo||''}">
          </div>
        </div>
        <div class="field"><label>Имя <span class="req">*</span></label><input class="input" id="mp-name" value="${esc(m.name)}" placeholder="Иван Иванов"></div>
        <div class="field"><label>Должность</label><input class="input" id="mp-role" value="${esc(m.role||'')}" placeholder="Барбер"></div>
        <div class="field"><label>Цвет</label><div class="flex aic gap12"><input type="color" id="mp-color" value="${m.color||'#fb7185'}" style="width:50px;height:38px;border:none;border-radius:8px;cursor:pointer;background:none"><input class="input" id="mp-color-hex" value="${m.color||'#fb7185'}" style="max-width:120px"></div></div>
        <div class="field"><label>О себе</label><textarea class="input" id="mp-bio" rows="3" placeholder="Краткая информация о мастере...">${esc(m.bio||'')}</textarea></div>
        <input type="hidden" id="mp-edit-id" value="${m.id}">
      </div>
      <div class="modal-foot"><button class="btn btn-text" onclick="closeModal()">Отмена</button><button class="btn" onclick="updateMaster()">Сохранить</button></div>
    </div>
  </div>`;
  document.getElementById('mp-color').oninput=e=>document.getElementById('mp-color-hex').value=e.target.value;
  document.getElementById('mp-color-hex').oninput=e=>{try{document.getElementById('mp-color').value=e.target.value}catch(_){}};
}
async function updateMaster(){
  const id=document.getElementById('mp-edit-id').value;
  const name=document.getElementById('mp-name').value.trim();
  if(!name){alert('Введите имя мастера');return}
  const m={id,name,role:document.getElementById('mp-role').value.trim(),color:document.getElementById('mp-color-hex').value,bio:document.getElementById('mp-bio').value.trim(),photo:document.getElementById('mp-photo-data').value};
  await api('master/update',m);
  closeModal();await loadState();render();
}
function closeModal(){document.getElementById('modal-root').innerHTML=''}

function adminServices(){
  return `<div class="card mb16">
    <div class="flex jcb aic">
      <div><div class="h2">Услуги</div><div class="muted">${S.services.length} услуг</div></div>
      <button class="btn" onclick="openServiceModal()">+ Добавить услугу</button>
    </div>
  </div>
  <div class="tbl-wrap">
    ${S.services.length?`<table class="tbl"><thead><tr><th>Название</th><th>Длительность</th><th>Цена</th><th>Статус</th><th></th></tr></thead><tbody>${S.services.map(s=>`<tr><td><b>${esc(s.name)}</b></td><td>${s.duration} мин</td><td><b>${fmt(s.price)} ₽</b></td><td><span class="badge badge-green">Активна</span></td><td><button class="btn btn-text" onclick="delService('${s.id}')" style="color:var(--accent-dd)">${I.trash}</button></td></tr>`).join('')}</tbody></table>`:`<div class="empty">Услуг пока нет. Добавьте первую услугу.</div>`}
  </div>`;
}
function openServiceModal(){
  document.getElementById('modal-root').innerHTML=`<div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><h3>Новая услуга</h3><button class="modal-close" onclick="closeModal()">${I.close}</button></div>
      <div class="modal-body">
        <div class="field"><label>Название <span class="req">*</span></label><input class="input" id="sp-name" placeholder="Мужская стрижка"></div>
        <div class="field"><label>Описание</label><textarea class="input" id="sp-desc" rows="2" placeholder="Краткое описание услуги..."></textarea></div>
        <div class="row">
          <div class="field"><label>Длительность, мин</label><input class="input" id="sp-dur" type="number" value="30"></div>
          <div class="field"><label>Цена, ₽</label><input class="input" id="sp-price" type="number" value="0"></div>
        </div>
      </div>
      <div class="modal-foot"><button class="btn btn-text" onclick="closeModal()">Отмена</button><button class="btn" onclick="saveService()">Сохранить</button></div>
    </div>
  </div>`;
}
async function saveService(){
  const name=document.getElementById('sp-name').value.trim();
  if(!name){alert('Введите название');return}
  await api('service',{user_id:currentUser?currentUser.id:null,name,duration:+document.getElementById('sp-dur').value||30,price:+document.getElementById('sp-price').value||0,description:document.getElementById('sp-desc').value.trim()});
  closeModal();await loadState();render();
}
async function delService(id){if(!confirm('Удалить услугу?'))return;await api('service/delete',{id});await loadState();render()}

function adminProducts(){
  return `<div class="card mb16">
    <div class="flex jcb aic">
      <div><div class="h2">Товары</div><div class="muted">${S.products.length} товаров · Каталог товаров для продажи</div></div>
      <button class="btn" onclick="openProductModal()">+ Добавить товар</button>
    </div>
  </div>
  <div class="tbl-wrap">
    ${S.products.length?`<table class="tbl"><thead><tr><th>Фото</th><th>Название</th><th>Цена</th><th>Наличие</th><th>Статус</th><th></th></tr></thead><tbody>${S.products.map(p=>`<tr><td><div class="av" style="width:36px;height:36px;font-size:12px">${p.photo?`<img src="${p.photo}">`:initials(p.name)}</div></td><td><b>${esc(p.name)}</b></td><td><b>${fmt(p.price)} ₽</b></td><td><span class="badge badge-green">${p.stock} шт</span></td><td><span class="badge badge-green">Активен</span></td><td><button class="btn btn-text" onclick="delProduct('${p.id}')" style="color:var(--accent-dd)">${I.trash}</button></td></tr>`).join('')}</tbody></table>`:`<div class="empty">Товаров пока нет. Нажмите «Добавить товар».</div>`}
  </div>`;
}
function openProductModal(){
  document.getElementById('modal-root').innerHTML=`<div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><h3>Новый товар</h3><button class="modal-close" onclick="closeModal()">${I.close}</button></div>
      <div class="modal-body">
        <div class="photo-upload">
          <div class="photo-preview" id="pp-photo">?<div class="cam">${I.cam}</div></div>
          <div>
            <div class="h2">Фото товара</div>
            <div class="muted mb12">Загрузите с компьютера или из галереи телефона</div>
            <label class="btn btn-ghost btn-sm upload-btn">${I.cam} Загрузить фото<input type="file" accept="image/*" onchange="readPhoto(this,'pp-photo','pp-photo-data')"></label>
            <input type="hidden" id="pp-photo-data">
          </div>
        </div>
        <div class="field"><label>Название <span class="req">*</span></label><input class="input" id="pp-name" placeholder="Шампунь для волос"></div>
        <div class="row">
          <div class="field"><label>Цена, ₽</label><input class="input" id="pp-price" type="number" value="0"></div>
          <div class="field"><label>Наличие, шт</label><input class="input" id="pp-stock" type="number" value="0"></div>
        </div>
      </div>
      <div class="modal-foot"><button class="btn btn-text" onclick="closeModal()">Отмена</button><button class="btn" onclick="saveProduct()">Сохранить</button></div>
    </div>
  </div>`;
}
async function saveProduct(){
  const name=document.getElementById('pp-name').value.trim();
  if(!name){alert('Введите название');return}
  await api('product',{user_id:currentUser?currentUser.id:null,name,price:+document.getElementById('pp-price').value||0,stock:+document.getElementById('pp-stock').value||0,photo:document.getElementById('pp-photo-data').value});
  closeModal();await loadState();render();
}
async function delProduct(id){if(!confirm('Удалить товар?'))return;await api('product/delete',{id});await loadState();render()}

function adminSlots(){
  return `<div class="card mb16">
    <div class="h2 mb12">Создать слоты времени</div>
    <div class="muted mb16">Клиенты видят свободные слоты и записываются на них</div>
    <div class="row">
      <div class="field"><label>Мастер <span class="req">*</span></label><select class="input" id="sl-master">${S.masters.length?S.masters.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join(''):'<option>Сначала добавьте мастера</option>'}</select></div>
      <div class="field"><label>Дата <span class="req">*</span></label><input class="input" id="sl-date" type="date" value="${new Date().toISOString().slice(0,10)}"></div>
    </div>
    <div class="row">
      <div class="field"><label>С</label><input class="input" id="sl-from" type="time" value="09:00"></div>
      <div class="field"><label>До</label><input class="input" id="sl-to" type="time" value="18:00"></div>
      <div class="field"><label>Шаг, мин</label><select class="input" id="sl-step"><option value="30">30</option><option value="60">60</option><option value="15">15</option></select></div>
    </div>
    <button class="btn btn-lg" onclick="genSlots()">Сгенерировать слоты</button>
  </div>
  <div class="card">
    <div class="flex jcb aic mb12"><div class="h2">Все слоты <span class="muted">— ${S.slots.length}</span></div><button class="btn btn-text" onclick="clearSlots()" style="color:var(--accent-dd)">Очистить все</button></div>
    ${S.slots.length?`<table class="tbl"><thead><tr><th>Дата</th><th>Время</th><th>Мастер</th><th>Статус</th></tr></thead><tbody>${S.slots.sort((a,b)=>a.date+a.time>b.date+b.time?1:-1).map(s=>`<tr><td>${formatDate(s.date)}</td><td><b>${esc(s.time)}</b></td><td>${esc(masterName(s.master_id))}</td><td>${s.booked?'<span class="badge badge-blue">Занят</span>':'<span class="badge badge-green">Свободен</span>'}</td></tr>`).join('')}</tbody></table>`:`<div class="empty">Слотов пока нет. Создайте их, чтобы клиенты могли записаться.</div>`}
  </div>`;
}
async function genSlots(){
  if(!S.masters.length){alert('Сначала добавьте мастера');return}
  const masterId=document.getElementById('sl-master').value;
  const date=document.getElementById('sl-date').value;
  const from=document.getElementById('sl-from').value;
  const to=document.getElementById('sl-to').value;
  const step=+document.getElementById('sl-step').value;
  if(!masterId||!date){alert('Выберите мастера и дату');return}
  const[fh,fm]=from.split(':').map(Number);
  const[th,tm]=to.split(':').map(Number);
  let cur=fh*60+fm,end=th*60+tm;
  let count=0;
  while(cur<end){
    const time=`${String(Math.floor(cur/60)).padStart(2,'0')}:${String(cur%60).padStart(2,'0')}`;
    const exists=S.slots.some(s=>s.master_id==masterId&&s.date==date&&s.time==time);
    if(!exists){await api('slot',{user_id:currentUser?currentUser.id:null,master_id:masterId,date,time});count++}
    cur+=step;
  }
  await loadState();render();
  alert('Создано слотов: '+count);
}
async function clearSlots(){if(!confirm('Удалить все слоты?'))return;await api('slots/clear',{});await loadState();render()}

function adminClients(){
  const map={};
  S.appointments.forEach(a=>{const k=a.client_phone;if(!map[k])map[k]={name:a.client_name,phone:a.client_phone,email:a.client_email,visits:0,spent:0};map[k].visits++;map[k].spent+=getPrice(a)});
  const clients=Object.values(map);
  return `<div class="card mb16"><div class="flex jcb aic"><div><div class="h2">Клиенты</div><div class="muted">${clients.length} клиентов в базе</div></div></div></div>
  <div class="tbl-wrap">${clients.length?`<table class="tbl"><thead><tr><th>Клиент</th><th>Телефон</th><th>Email</th><th>Визитов</th><th>Потрачено</th></tr></thead><tbody>${clients.map(c=>`<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.phone)}</td><td>${esc(c.email||'—')}</td><td>${c.visits}</td><td><b>${fmt(c.spent)} ₽</b></td></tr>`).join('')}</tbody></table>`:`<div class="empty">Клиентов пока нет.</div>`}</div>`;
}

function adminSettings(){
  return `<div class="card mb16">
    <div class="h2 mb12">Бизнес</div>
    <div class="field"><label>Название</label><input class="input" id="set-name" value="${esc(S.business.name)}" placeholder="Название бизнеса"></div>
    <div class="field"><label>Адрес</label><input class="input" id="set-addr" value="${esc(S.business.address)}" placeholder="Город, улица, дом"></div>
    <div class="field"><label>Обложка (баннер)</label>
      <div class="cover-upload" onclick="document.getElementById('set-cover-file').click()">
        ${S.business.cover?`<img src="${S.business.cover}">`:'<div>📷 Выбрать обложку</div>'}
      </div>
      <input type="file" id="set-cover-file" accept="image/*" style="display:none" onchange="readCover(this)">
      <input type="hidden" id="set-cover" value="${S.business.cover||''}">
    </div>
    <button class="btn" onclick="saveSettings()">Сохранить</button>
  </div>
  <div class="card mb16">
    <div class="h2 mb12">Публичная ссылка на запись</div>
    <div class="muted mb12">Эту ссылку отправляйте клиентам. Они откроют её на телефоне и запишутся.</div>
    <div class="flex aic gap12"><input class="input" id="pub-link" value="${location.origin}/#/book" readonly><button class="btn btn-ghost" onclick="copyPubLink()">📋 Копировать</button></div>
  </div>
  <div class="card mb16">
    <div class="h2 mb12">Тема оформления</div>
    <div class="muted mb12">Переключайте светлую и тёмную тему кнопкой луны/солнца в верхней панели</div>
    <button class="btn btn-ghost" onclick="toggleTheme()">${darkMode?'☀ Светлая тема':'🌙 Тёмная тема'}</button>
  </div>
  <div class="card">
    <div class="h2 mb12" style="color:var(--accent-dd)">Опасная зона</div>
    <div class="muted mb12">Сбросить все данные (мастера, услуги, товары, слоты, записи)</div>
    <button class="btn btn-ghost" style="color:var(--accent-dd);border-color:var(--accent-dd)" onclick="resetData()">Сбросить все данные</button>
  </div>`;
}
function copyPubLink(){const v=document.getElementById('pub-link').value;navigator.clipboard?navigator.clipboard.writeText(v).then(()=>alert('Скопировано: '+v)):alert(v)}
function readCover(input){
  const f=input.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{
    document.querySelector('.cover-upload').innerHTML=`<img src="${r.result}">`;
    document.getElementById('set-cover').value=r.result;
  };
  r.readAsDataURL(f);
}
async function saveSettings(){
  await api('business',{name:document.getElementById('set-name').value.trim(),address:document.getElementById('set-addr').value.trim(),cover:document.getElementById('set-cover').value,user_id:currentUser?currentUser.id:null});
  await loadState();alert('Сохранено');render();
}
async function resetData(){if(!confirm('Удалить все данные?'))return;await api('reset',{});await loadState();render()}
function openNewAppt(){
  if(!S.masters.length||!S.services.length||!S.slots.length){alert('Сначала добавьте мастеров, услуги и слоты времени');return}
  alert('Клиенты записываются сами через ссылку: '+location.origin+'/#/book');
}

function renderBook(){
  const st=bookState;
  const steps=['Услуги','Мастер','Время','Данные','Готово'];
  const stepper=steps.map((l,i)=>{
    const n=i+1;
    const cls=n<st.step?'done':n==st.step?'active':'';
    const line=i<steps.length-1?`<div class="step-line ${n<st.step?'done':''}"></div>`:'';
    return `<div class="step ${cls}"><div class="step-block"><div class="step-circle">${n<st.step?I.check.replace('class="icon"','class="icon-sm"'):n}</div><div class="step-label">${l}</div></div></div>${line}`;
  }).join('');
  let body='';
  if(st.step==1)body=bookServices();
  else if(st.step==2)body=bookMaster();
  else if(st.step==3)body=bookTime();
  else if(st.step==4)body=bookData();
  else body=bookDone();
  const total=st.services.reduce((s,id)=>s+(S.services.find(x=>x.id==id)?.price||0),0);
  const dur=st.services.reduce((s,id)=>s+(S.services.find(x=>x.id==id)?.duration||0),0);
  return `<div style="background:var(--bg);min-height:100vh">
    <div class="book-wrap">
      <div class="book-head">
        <div class="bn">${esc(S.business.name)||'MyClient'}</div>
        ${S.business.address?`<div class="loc">${I.bldg}<span>${esc(S.business.address)}</span></div>`:''}
      </div>
      ${S.business.cover?`<div class="book-cover"><img src="${S.business.cover}"></div>`:''}
      <div class="stepper">${stepper}</div>
      <div class="card" id="book-body">${body}</div>
      ${st.step<5?`<div class="book-foot">
        <div class="book-total"><div class="lbl">${st.services.length} услуг · ${dur} мин</div><div class="val">${fmt(total)} ₽</div></div>
        ${st.step>1?`<button class="btn btn-ghost" onclick="bookPrev()">← Назад</button>`:''}
        <button class="btn" onclick="bookNext()" id="book-next" ${st.step==1&&!st.services.length?'disabled':''}>${st.step==4?'Подтвердить':'Далее →'}</button>
      </div>`:''}
    </div>
  </div>`;
}

function bookServices(){
  if(!S.services.length)return `<div class="empty">Услуг пока нет. Загляните позже.</div>`;
  return `<div class="h2 mb16">Выберите услуги</div>${S.services.map(s=>`<div class="svc-card ${bookState.services.includes(s.id)?'sel':''}" onclick="toggleSvc('${s.id}')">
    <div class="svc-check">${bookState.services.includes(s.id)?I.check:''}</div>
    <div class="svc-info"><div class="nm">${esc(s.name)}</div><div class="dr">${s.duration} мин</div></div>
    <div class="svc-price">${fmt(s.price)} ₽</div>
  </div>`).join('')}`;
}
function toggleSvc(id){
  const i=bookState.services.indexOf(id);
  if(i>=0)bookState.services.splice(i,1);else bookState.services.push(id);
  render();
}
function bookMaster(){
  if(!S.masters.length)return `<div class="empty">Мастеров пока нет.</div>`;
  return `<div class="h2 mb16">Выберите мастера</div>
  <div class="master-pick ${!bookState.masterId?'sel':''}" onclick="pickMaster('')"><div class="av">?</div><div class="info"><div class="nm">Не важно</div><div class="rl">Любой свободный мастер</div></div></div>
  ${S.masters.map(m=>`<div class="master-pick ${bookState.masterId==m.id?'sel':''}" onclick="pickMaster('${m.id}')">
    <div class="av">${m.photo?`<img src="${m.photo}">`:initials(m.name)}</div>
    <div class="info"><div class="nm">${esc(m.name)}</div><div class="rl">${esc(m.role||'Мастер')}</div></div>
  </div>`).join('')}`;
}
function pickMaster(id){bookState.masterId=id||null;render()}

function bookTime(){
  if(!S.slots.length)return `<div class="empty">Свободных слотов пока нет.</div>`;
  const dates=[...new Set(S.slots.filter(s=>!s.booked).map(s=>s.date))].sort();
  if(!dates.length)return `<div class="empty">Все слоты заняты.</div>`;
  if(!bookState.date||!dates.includes(bookState.date))bookState.date=dates[0];
  const dateCards=dates.map(d=>`<div class="date-card ${bookState.date==d?'sel':''}" onclick="pickDate('${d}')"><div class="dow">${formatDateShort(d)}</div><div class="day">${d.split('-')[2]}</div></div>`).join('');
  let slots=S.slots.filter(s=>s.date==bookState.date&&!s.booked);
  if(bookState.masterId)slots=slots.filter(s=>s.master_id==bookState.masterId);
  return `<div class="h2 mb16">Выберите дату и время</div>
  <div class="date-row">${dateCards}</div>
  <div class="slot-grid">${slots.length?slots.map(s=>`<button class="slot-btn ${bookState.time==s.time?'sel':''}" onclick="pickTime('${s.time}','${s.id}','${s.master_id}')">${s.time}</button>`).join(''):'<div class="muted">На эту дату слотов нет</div>'}</div>`;
}
function pickDate(d){bookState.date=d;bookState.time=null;render()}
function pickTime(t,slotId,masterId){bookState.time=t;bookState.slotId=slotId;if(!bookState.masterId)bookState.masterId=masterId;render()}

function bookData(){
  const prods=S.products.length?`<div class="field">
    <label>Товары — хотите что-то купить? <span class="muted">— необязательно</span></label>
    <div class="muted mb12" style="font-size:12px">Отметьте товары, которые хотите приобрести. Мастер подготовит их к вашему визиту. Оплата в салоне.</div>
    ${S.products.map(p=>`<div class="svc-card ${bookState.productsWanted.includes(p.id)?'sel':''}" onclick="toggleProd('${p.id}')">
      <div class="svc-check">${bookState.productsWanted.includes(p.id)?I.check:''}</div>
      ${p.photo?`<div class="prod-thumb"><img src="${p.photo}"></div>`:`<div class="prod-thumb prod-thumb-empty">${initials(p.name)}</div>`}
      <div class="svc-info"><div class="nm">${esc(p.name)}</div><div class="dr">${p.stock>0?'в наличии':'нет в наличии'}</div></div>
      <div class="svc-price">${fmt(p.price)} ₽</div>
    </div>`).join('')}
  </div>`:'';
  return `<div class="h2 mb16">Ваши данные</div>
  <div class="field"><label>Имя <span class="req">*</span></label><input class="input" id="bk-name" value="${esc(bookState.name)}" placeholder="Ваше имя"></div>
  <div class="field"><label>Телефон <span class="req">*</span></label><input class="input" id="bk-phone" type="tel" value="${esc(bookState.phone)}" placeholder="+7 (999) 123-45-67"></div>
  <div class="field"><label>Email <span class="req">*</span></label><input class="input" id="bk-email" type="email" value="${esc(bookState.email)}" placeholder="you@gmail.com"><div class="muted mt8" style="font-size:12px">На эту почту придёт напоминание за 3 дня до визита</div></div>
  ${prods}
  <div class="remind-box">
    <h4>🔔 Напоминание о записи</h4>
    <div class="muted" style="font-size:13px">Мы пришлём напоминание на ваш Gmail за 3 дня до визита. Нажмите кнопку ниже после подтверждения записи.</div>
  </div>`;
}
function toggleProd(id){
  const nameEl=document.getElementById('bk-name');
  const phoneEl=document.getElementById('bk-phone');
  const emailEl=document.getElementById('bk-email');
  if(nameEl)bookState.name=nameEl.value;
  if(phoneEl)bookState.phone=phoneEl.value;
  if(emailEl)bookState.email=emailEl.value;
  const i=bookState.productsWanted.indexOf(id);
  if(i>=0)bookState.productsWanted.splice(i,1);else bookState.productsWanted.push(id);
  render();
}
async function bookNext(){
  const st=bookState;
  if(st.step==1){if(!st.services.length){alert('Выберите услугу');return}st.step=2}
  else if(st.step==2){st.step=3}
  else if(st.step==3){if(!st.time){alert('Выберите время');return}st.step=4}
  else if(st.step==4){
    const name=document.getElementById('bk-name').value.trim();
    const phone=document.getElementById('bk-phone').value.trim();
    const email=document.getElementById('bk-email').value.trim();
    if(!name||!phone||!email){alert('Заполните имя, телефон и email');return}
    st.name=name;st.phone=phone;st.email=email;
    const appt={user_id:(S.slots.find(s=>s.id==st.slotId)||{}).user_id||(S.masters.find(m=>m.id==st.masterId)||{}).user_id||null,slot_id:st.slotId,service_id:st.services[0],master_id:st.masterId,date:st.date,time:st.time,client_name:name,client_phone:phone,client_email:email,products_wanted:st.productsWanted};
    const r=await api('book',appt);
    st.apptId=r.id;st.apptData=r;st.step=5;render();return;
  }
  render();
}
function bookPrev(){bookState.step--;render()}

function bookDone(){
  const a=bookState.apptData||S.appointments.find(x=>x.id==bookState.apptId);
  if(!a)return `<div class="success"><div class="ico">${I.check}</div><h2>Готово!</h2></div>`;
  const svc=S.services.find(s=>s.id==a.service_id);
  const m=S.masters.find(x=>x.id==a.master_id);
  const gmailUrl=`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(a.client_email)}&su=${encodeURIComponent('Напоминание о записи · MyClient')}&body=${encodeURIComponent('Здравствуйте, '+a.client_name+'!\n\nНапоминаем о вашей записи:\n\nУслуга: '+(svc?svc.name:'')+'\nМастер: '+(m?m.name:'')+'\nДата: '+formatDate(a.date)+'\nВремя: '+a.time+'\n\nЖдём вас!\n\n— MyClient')}`;
  return `<div class="success">
    <div class="ico">${I.check}</div>
    <h2>Вы записаны!</h2>
    <p>${svc?esc(svc.name):'Услуга'} · ${m?esc(m.name):'Мастер'}<br>${formatDate(a.date)} в ${esc(a.time)}</p>
    <div style="text-align:left;background:var(--card);border:1px solid var(--border);border-radius:12px;padding:16px;margin:16px 0">
      <div class="flex jcb mb8"><span class="muted">Клиент</span><b>${esc(a.client_name)}</b></div>
      <div class="flex jcb mb8"><span class="muted">Телефон</span><b>${esc(a.client_phone)}</b></div>
      <div class="flex jcb mb8"><span class="muted">Email</span><b>${esc(a.client_email)}</b></div>
      <div class="flex jcb mb8"><span class="muted">Услуга</span><b>${svc?esc(svc.name):'—'}</b></div>
      <div class="flex jcb mb16"><span class="muted">Стоимость услуги</span><b>${svc?fmt(svc.price):0} ₽</b></div>
      ${bookState.productsWanted.length?`<div style="border-top:1px solid var(--border);padding-top:12px;margin-bottom:12px"><div class="muted mb8" style="font-size:13px">Товары к покупке (${bookState.productsWanted.length}):</div>${bookState.productsWanted.map(pid=>{const p=S.products.find(x=>x.id==pid);if(!p)return'';return `<div class="flex jcb mb8"><span>${esc(p.name)}</span><b>${fmt(p.price)} ₽</b></div>`}).join('')}<div class="flex jcb" style="border-top:1px solid var(--border);padding-top:8px"><span><b>Итого к оплате в салоне</b></span><b>${fmt((svc?svc.price:0)+bookState.productsWanted.reduce((s,pid)=>s+(S.products.find(x=>x.id==pid)?.price||0),0))} ₽</b></div></div>`:'<div class="flex jcb"><span class="muted">Итого</span><b>${svc?fmt(svc.price):0} ₽</b></div>'}
    </div>
    <div class="mt16">
      <button class="btn btn-block btn-lg" onclick="bookState={step:1,services:[],masterId:null,date:null,time:null,slotId:null,name:'',phone:'',email:'',apptId:null,apptData:null,productsWanted:[]};go('#/book')">Записаться ещё раз</button>
    </div>
  </div>`;
}

async function enablePush(){
  if(!('Notification'in window)){alert('Браузер не поддерживает уведомления');return}
  const p=await Notification.requestPermission();
  if(p=='granted'){new Notification('MyClient',{body:'Уведомления включены! Напомним за 3 дня до записи.',icon:'/logo.svg'});scheduleReminders()}
  else{alert('Уведомления заблокированы. Разрешите в настройках браузера.')}
}
function testPush(){
  if(!('Notification'in window)){alert('Не поддерживается');return}
  if(Notification.permission=='granted'){new Notification('MyClient · напоминание',{body:'Напоминаем о записи! Через 3 дня — ваш визит.',icon:'/logo.svg'})}
  else{enablePush()}
}
function scheduleReminders(){
  S.appointments.forEach(a=>{
    const when=new Date(a.date+'T'+a.time);when.setDate(when.getDate()-3);
    const delay=when.getTime()-Date.now();
    if(delay>0&&delay<72*3600*1000){
      setTimeout(()=>{
        if(Notification.permission=='granted'){
          new Notification('MyClient · напоминание',{body:'Через 3 дня — '+formatDate(a.date)+' в '+a.time+'. '+svcName(a.service_id),icon:'/logo.svg'});
        }
      },Math.min(delay,2147483647));
    }
  });
}

function toggleChat(){
  const w=document.getElementById('chat-widget');
  if(w)w.style.display=w.style.display=='none'?'flex':'none';
}
function chatAnswer(q){
  const answers={
    howto:'ИНСТРУКЦИЯ:\n1. Зарегистрируйтесь (4 шага)\n2. Услуги → Добавить услугу (название, цена, длительность)\n3. Мастера → Добавить мастера (имя, фото, должность)\n4. Товары → Добавить товар (название, цена, фото)\n5. Слоты времени → Выбрать мастера, дату, время → Сгенерировать\n6. Скопировать ссылку → Отправить клиентам\n7. Клиенты записываются сами → Вы видите записи в разделе «Записи»\n8. Меняйте статус: Новый → Выполнен → Отменён',
    addservice:'Раздел «Услуги» → кнопка «+ Добавить услугу» → введите название, длительность и цену → «Сохранить». Услуга появится в списке и будет доступна клиентам при записи.',
    addmaster:'Раздел «Мастера» → «+ Добавить мастера» → нажмите «Загрузить фото» (с компьютера или телефона) → введите имя, должность, цвет → «Сохранить». Фото увидят клиенты при записи.',
    addslot:'Раздел «Слоты времени» → выберите мастера → выберите дату → укажите время «С» и «До» → выберите шаг (30 мин) → «Сгенерировать слоты». Создадутся слоты: 09:00, 09:30, 10:00 и т.д.',
    addproduct:'Раздел «Товары» → «+ Добавить товар» → загрузите фото → введите название, цену, количество → «Сохранить». Клиент сможет выбрать товар при записи.',
    link:'Главная → кнопка «Ссылка клиентам» или Настройки → «Публичная ссылка на запись» → «Копировать». Отправьте ссылку клиентам. Они откроют её и запишутся сами.',
    status:'Раздел «Записи» → в строке записи нажмите кнопку статуса: «Новый» (розовая), «Выполнен» (зелёная), «Отменён» (красная). Статус меняется мгновенно.',
    remind:'Раздел «Записи» → кнопка «Напомнить клиенту» под записью → откроется Gmail с готовым письмом → нажмите «Отправить». Или кнопка «Напомнить всем» вверху таблицы.',
    theme:'Нажмите иконку луны в верхней панели админки. Тема переключится на тёмную. Иконка поменяется на солнце. Нажмите ещё раз — вернётся светлая тема.',
    data:'Нет. Каждый мастер видит только свои данные. Когда вы регистрируетесь, ваши услуги, мастера и записи видны только вам. Другой мастер видит свои.',
    price:'Полностью бесплатно. Это дипломный проект — все функции без ограничений.',
    email:'Напишите: alin4in@gmail.com — ответим в течение часа.'
  };
  const w=document.getElementById('chat-widget');
  if(!w)return;
  const body=w.querySelector('.chat-widget-body');
  const text=(answers[q]||'Спасибо за вопрос!').replace(/\n/g,'<br>');
  body.innerHTML+='<div class="chat-msg user">'+text+'</div>';
  setTimeout(()=>{body.innerHTML+='<div class="chat-msg bot">Если есть ещё вопросы — пишите на alin4in@gmail.com</div>';body.scrollTop=body.scrollHeight},800);
  body.scrollTop=body.scrollHeight;
}
function svcName(id){return S.services.find(s=>s.id==id)?.name||'—'}
function masterName(id){return S.masters.find(m=>m.id==id)?.name||'Любой мастер'}
function masterAv(id){const m=S.masters.find(x=>x.id==id);if(!m)return`<div class="av">?</div>`;return`<div class="av">${m.photo?`<img src="${m.photo}">`:initials(m.name)}</div>`}
function getPrice(a){const s=S.services.find(x=>x.id==a.service_id);return s?s.price:0}
function getProdPrice(a){try{const w=JSON.parse(a.products_wanted||'[]');return w.reduce((s,pid)=>{const p=S.products.find(x=>x.id==pid);return s+(p?p.price:0)},0)}catch(e){return 0}}
function formatDate(d){if(!d)return'—';const[y,m,da]=d.split('-');return`${da} ${['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'][+m-1]}`}
function formatDateShort(d){if(!d)return'';const dt=new Date(d+'T00:00');return['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][dt.getDay()===0?6:dt.getDay()-1]}

(async function(){
  if(currentUser){admin=true;}
  await loadState();
  render();
  if('Notification'in window&&Notification.permission=='granted')scheduleReminders();
})();

