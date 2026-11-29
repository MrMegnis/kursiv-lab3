/* Курсив — статический учебный прототип. Данные ниже демонстрационные. */
const courses = [
  {id:'python-start',title:'Python с нуля: первые программы',category:'Программирование',level:'start',levelText:'С нуля',time:'4–6 часов',badge:'Для первого шага',art:'art-green',glyph:'Py',lead:'Спокойное знакомство с Python: от первой строки к маленькой рабочей программе. Предыдущий опыт не нужен.',short:'Переменные, условия и первые практические задачи.',outcomes:['Напишешь и запустишь простую программу','Разберёшься с переменными и типами данных','Используешь условия для решения задачи'],syllabus:['Первая программа и среда запуска','Данные и переменные','Ветвления и небольшая практика'],lesson:'Первая строка на Python',lessonCopy:'Узнай, как вывести сообщение на экран и зачем нужна функция print().'},
  {id:'python-data',title:'Python для работы с данными',category:'Аналитика',level:'basic',levelText:'Есть основы',time:'6–8 часов',badge:'Практический навык',art:'art-peach',glyph:'[]',lead:'Первый шаг к анализу данных: списки, таблицы и небольшие вычисления на Python. Нужны базовые знания синтаксиса.',short:'Таблицы, списки и простые вычисления.',outcomes:['Поймёшь, как хранить данные в списках','Сделаешь простую сводку по таблице','Научишься замечать пропуски в данных'],syllabus:['Структуры данных','Таблицы и чтение файлов','Первая сводка по данным'],lesson:'Знакомство со списками',lessonCopy:'Попробуй сохранить несколько значений и найти нужный элемент.'},
  {id:'python-automation',title:'Автоматизация повседневных задач',category:'Продуктивность',level:'basic',levelText:'Есть основы',time:'5–7 часов',badge:'Для практики',art:'art-blue',glyph:'{ }',lead:'Потренируйся превращать повторяющиеся действия в небольшие скрипты. Нужны базовые знания Python.',short:'Файлы, текст и полезные небольшие скрипты.',outcomes:['Составишь алгоритм для повторяющейся задачи','Обработаешь несколько текстовых файлов','Сделаешь понятный вывод результата'],syllabus:['Поиск повторяющихся действий','Работа с файлами','Первый полезный скрипт'],lesson:'Почему автоматизация помогает',lessonCopy:'Разбери задачу на повторяемые шаги и наметь алгоритм.'}
];
const $ = id => document.getElementById(id);
const testing = new URLSearchParams(location.search).get('test') === '1';
const reset = new URLSearchParams(location.search).get('reset') === '1';
// Тестовый и обычный режимы используют разные хранилища: проверка не меняет
// запись участника и не переносит флаг test в его следующую сессию.
const storagePrefix = testing ? 'kursiv-test' : 'kursiv';
const store = {session:`${storagePrefix}-session-v2`,enrolled:`${storagePrefix}-enrolled-v2`,events:`${storagePrefix}-events-v2`};
if (reset && testing) { Object.values(store).forEach(key => {localStorage.removeItem(key);sessionStorage.removeItem(key);}); }
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const now = () => Date.now();
function session() {
  let state;
  try { state = JSON.parse(sessionStorage.getItem(store.session) || 'null'); } catch { state = null; }
  if (!state || now() - state.lastActive > 30*60*1000) state = {id:uuid(),lastActive:now(),firstAttempt:null,test:testing};
  state.lastActive = now();
  sessionStorage.setItem(store.session,JSON.stringify(state));
  return state;
}
function saveSession(state){state.lastActive=now();sessionStorage.setItem(store.session,JSON.stringify(state));}
function readEnrolled(){try{return JSON.parse(localStorage.getItem(store.enrolled)||'{}')}catch{return {}}}
function record(event,courseId=null,extra={}) {
  const state=session();
  const payload={event,at:new Date().toISOString(),session_id:state.id,attempt_id:state.firstAttempt?.id||null,course_id:courseId,test:state.test,...extra};
  let events=[];try{events=JSON.parse(localStorage.getItem(store.events)||'[]')}catch{}
  events.push(payload);localStorage.setItem(store.events,JSON.stringify(events.slice(-500)));
  if (window.KURSIV_METRIKA_ID && typeof window.ym === 'function') {
    const sent = testing ? () => console.info('[Курсив: Метрика отправила] '+JSON.stringify({event,session_id:state.id,test:true})) : undefined;
    window.ym(window.KURSIV_METRIKA_ID,'reachGoal',event,payload,sent);
  }
  if(testing) console.info('[Курсив: событие] '+JSON.stringify(payload));
}
function initMetrika(){
  const id=Number(window.KURSIV_METRIKA_ID);
  if(!Number.isSafeInteger(id)||id<=0)return;
  (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=Date.now();k=e.createElement(t);a=e.getElementsByTagName(t)[0];k.async=1;k.src=r;a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');
  window.ym(id,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});
}
let selected=null;
function showSection(which){
  $('hero').hidden=which!=='catalog';$('catalog').hidden=which!=='catalog';$('course-detail').hidden=which!=='detail';$('success-screen').hidden=which!=='success';
  $('how-it-works').hidden=which!=='catalog';
  window.scrollTo({top:0,behavior:'instant'});
}
function renderCatalog(){
  const term=$('course-search').value.trim().toLocaleLowerCase('ru');const level=$('level-filter').value;
  const filtered=courses.filter(c=>(level==='all'||c.level===level)&&(!term||`${c.title} ${c.category} ${c.short}`.toLocaleLowerCase('ru').includes(term)));
  $('course-count').textContent=`${filtered.length} из ${courses.length} курсов`;
  $('empty-state').hidden=filtered.length!==0;
  $('course-list').innerHTML=filtered.map(c=>`<article class="course-card"><div class="card-art ${c.art}"><span class="card-badge">${c.badge}</span><span class="card-glyph" aria-hidden="true">${c.glyph}</span></div><div class="card-body"><span class="card-category">${c.category}</span><h3>${c.title}</h3><p>${c.short}</p><div class="card-meta"><span>◷ ${c.time}</span><span>✳ ${c.levelText}</span><span>Бесплатно</span></div><button class="card-open" type="button" data-course="${c.id}" aria-label="Открыть курс ${c.title}">Подробнее о курсе <span aria-hidden="true">↗</span></button></div></article>`).join('');
  document.querySelectorAll('[data-course]').forEach(button=>button.addEventListener('click',()=>openCourse(button.dataset.course)));
}
function openCourse(id){
  selected=courses.find(c=>c.id===id);if(!selected)return;
  $('detail-tags').innerHTML=`<span>${selected.levelText}</span><span>Бесплатно</span><span>${selected.time}</span>`;
  $('detail-title').textContent=selected.title;$('detail-lead').textContent=selected.lead;$('detail-level').textContent=selected.levelText;$('detail-time').textContent=selected.time;
  $('detail-outcomes').innerHTML=selected.outcomes.map(x=>`<li>${x}</li>`).join('');$('detail-syllabus').innerHTML=selected.syllabus.map(x=>`<li>${x}</li>`).join('');
  const enrolled=readEnrolled();$('enroll-button').innerHTML=enrolled[id]?'Перейти к материалу <span aria-hidden="true">↗</span>':'Поступить бесплатно <span aria-hidden="true">↗</span>';
  location.hash=`course/${id}`;showSection('detail');record('course_open',id);
}
function openCatalog(){location.hash='catalog';showSection('catalog');renderCatalog();record('catalog_open');}
function openEnrollment(){
  if(!selected)return;
  if(readEnrolled()[selected.id]){showSuccess(selected.id);return;}
  const state=session();
  if(!state.firstAttempt){state.firstAttempt={id:uuid(),courseId:selected.id};saveSession(state);record('enrollment_start',selected.id);}
  $('dialog-course').textContent=`${selected.title} · бесплатно`;$('form-error').hidden=true;$('display-name').value='';$('enroll-dialog').showModal();record('enrollment_form_open',selected.id);
}
function closeEnrollment(){if($('enroll-dialog').open){$('enroll-dialog').close();record('enrollment_cancel',selected?.id||null)}}
function finishEnrollment(event){
  event.preventDefault();if(!selected)return;
  if(testing && new URLSearchParams(location.search).get('error')==='1'){$('form-error').textContent='Демонстрационная ошибка. Убери параметр error=1 из адреса и повтори попытку.';$('form-error').hidden=false;record('enrollment_error',selected.id,{reason:'test_simulation'});return;}
  try{
    const enrolled=readEnrolled();enrolled[selected.id]={at:new Date().toISOString(),name:$('display-name').value.trim().slice(0,40)};localStorage.setItem(store.enrolled,JSON.stringify(enrolled));
    $('enroll-dialog').close();showSuccess(selected.id);
    const state=session();if(state.firstAttempt?.courseId===selected.id)record('enrollment_success',selected.id,{access_granted:true});
  }catch{ $('form-error').textContent='Не удалось сохранить запись в этом браузере. Проверь настройки хранения и попробуй ещё раз.';$('form-error').hidden=false;record('enrollment_error',selected.id,{reason:'storage_failure'}); }
}
function showSuccess(id){const c=courses.find(x=>x.id===id);if(!c)return;selected=c;const enrolled=readEnrolled()[id];$('success-title').textContent='Доступ открыт';$('success-copy').textContent=`${enrolled?.name?`${enrolled.name}, для тебя`:'Для тебя'} открыт демо-курс «${c.title}». Пробный материал доступен ниже.`;$('lesson-title').textContent=c.lesson;$('lesson-copy').textContent=c.lessonCopy;$('material-body').hidden=true;location.hash=`success/${id}`;showSection('success');}
function openMaterials(){if(!selected)return;$('material-body').hidden=false;$('material-body').innerHTML=`<strong>${selected.lesson}</strong><p>${selected.lessonCopy}</p><p>Пример для знакомства: <code>print("Привет, мир!")</code>. В настоящем курсе здесь был бы полный урок.</p>`;record('materials_open',selected.id);$('material-body').scrollIntoView({behavior:'smooth',block:'nearest'});}
function route(){const hash=decodeURIComponent(location.hash.slice(1));if(hash.startsWith('course/')){openCourse(hash.split('/')[1]);return}if(hash.startsWith('success/')){const id=hash.split('/')[1];if(readEnrolled()[id]){showSuccess(id);return}}openCatalog()}
initMetrika();
$('course-search').addEventListener('input',renderCatalog);
$('course-search').addEventListener('change',()=>record('filters_apply',null,{search_used:Boolean($('course-search').value.trim()),level:$('level-filter').value}));
$('level-filter').addEventListener('change',()=>{renderCatalog();record('filters_apply',null,{search_used:Boolean($('course-search').value.trim()),level:$('level-filter').value})});
$('back-to-catalog').addEventListener('click',openCatalog);$('enroll-button').addEventListener('click',openEnrollment);$('dialog-close').addEventListener('click',closeEnrollment);$('cancel-enroll').addEventListener('click',closeEnrollment);$('enroll-form').addEventListener('submit',finishEnrollment);$('enroll-dialog').addEventListener('cancel',event=>{event.preventDefault();closeEnrollment()});$('open-materials').addEventListener('click',openMaterials);$('success-catalog').addEventListener('click',openCatalog);
$('home-link').addEventListener('click',e=>{e.preventDefault();openCatalog()});$('nav-catalog').addEventListener('click',e=>{e.preventDefault();openCatalog()});$('hero-cta').addEventListener('click',()=>record('catalog_open'));
route();
// Только для локального QA: JSON.stringify(window.kursivDebug.events(), null, 2)
window.kursivDebug={events:()=>JSON.parse(localStorage.getItem(store.events)||'[]'),reset:()=>{Object.values(store).forEach(key=>{localStorage.removeItem(key);sessionStorage.removeItem(key)});location.hash='catalog';location.reload()}};
