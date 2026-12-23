import './style.css'

type ReviewStatus = '복습 필요' | '복습 중' | '완료'

interface WrongNote {
  id: number
  title: string
  category: string
  exam: string
  question: string
  answer: string
  explanation: string
  status: ReviewStatus
  wrongCount: number
  date: string
  accent: string
}

const seedNotes: WrongNote[] = [
  { id: 1, title: '정보보안기사 실기', category: '정보보안', exam: '2025년 기출', question: '다음 중 XSS 공격에 대한 설명으로 옳지 않은 것은?', answer: 'D. 웹 서버의 접근 권한을 상실시킨다', explanation: 'XSS는 신뢰할 수 있는 웹사이트에 악성 스크립트를 삽입하여 사용자의 세션을 탈취하거나 정보를 유출하는 공격입니다.', status: '복습 필요', wrongCount: 3, date: '2026-12-23', accent: '#5b78f6' },
  { id: 2, title: '운영체제', category: '컴퓨터공학', exam: '기사 필기', question: '프로세스 스케줄링에서 라운드 로빈 방식의 특징은?', answer: 'C. 동일한 시간 할당량으로 순환 실행한다', explanation: '라운드 로빈은 각 프로세스에 일정한 시간 할당량을 부여하고 준비 큐에서 순환하며 실행합니다.', status: '복습 중', wrongCount: 2, date: '2026-12-22', accent: '#8b5cf6' },
  { id: 3, title: '데이터베이스', category: '컴퓨터공학', exam: '기사 필기', question: 'ACID 중에서 트랜잭션의 원자성을 설명한 것은?', answer: 'A. 트랜잭션은 전부 실행되거나 전부 취소된다', explanation: '원자성(Atomicity)은 트랜잭션의 모든 연산이 완전히 수행되거나 하나도 수행되지 않아야 함을 의미합니다.', status: '복습 필요', wrongCount: 2, date: '2026-12-21', accent: '#ec4899' },
  { id: 4, title: '네트워크', category: '정보통신', exam: '기출 모의고사', question: 'TCP의 흐름 제어에 사용되는 주요 메커니즘은?', answer: 'B. 슬라이딩 윈도우', explanation: '슬라이딩 윈도우는 수신 측이 처리 가능한 버퍼 크기를 알려 전송 속도를 조절하는 흐름 제어 방식입니다.', status: '완료', wrongCount: 1, date: '2026-12-20', accent: '#14b8a6' },
  { id: 5, title: '소프트웨어 설계', category: '정보처리', exam: '정처기 실기', question: 'GoF 디자인 패턴 중 생성 패턴에 해당하지 않는 것은?', answer: 'D. 옵저버 패턴', explanation: '옵저버 패턴은 객체 간의 일대다 의존 관계를 정의하는 행위 패턴입니다.', status: '복습 중', wrongCount: 2, date: '2026-12-19', accent: '#f59e0b' },
  { id: 6, title: '인적 자원 관리', category: '경영', exam: '가나다 모의고사', question: '허시-블랜차드 상황적 리더십 이론의 핵심 요소는?', answer: 'C. 부하의 성숙도와 리더 행동', explanation: '상황적 리더십은 부하의 역량과 의지를 기준으로 지시형, 코칭형, 지원형, 위임형을 상황에 맞게 선택합니다.', status: '복습 필요', wrongCount: 1, date: '2026-12-18', accent: '#64748b' },
]

const saved = localStorage.getItem('exam-notes')
let notes: WrongNote[] = saved ? JSON.parse(saved) : seedNotes
let activeView: 'dashboard' | 'wrong' | 'review' = 'dashboard'
let searchQuery = ''
let categoryFilter = '전체'

const app = document.querySelector<HTMLDivElement>('#app')!

function icon(name: string) {
  const icons: Record<string, string> = {
    grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24"><path d="M20 11a8.1 8.1 0 0 0-15.5-2M4 4v5h5"/><path d="M4 13a8.1 8.1 0 0 0 15.5 2M20 20v-5h-5"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="m7 16 4-5 4 3 5-7"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>',
    chevron: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  }
  return icons[name] || ''
}

function persist() {
  localStorage.setItem('exam-notes', JSON.stringify(notes))
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char]!)
}

function render() {
  app.innerHTML = `
    <aside class="sidebar">
      <div class="brand"><div class="brand-mark">O</div><span>오답노트</span></div>
      <nav>
        <button class="${activeView === 'dashboard' ? 'active' : ''}" data-view="dashboard">${icon('grid')}<span>대시보드</span></button>
        <button class="${activeView === 'wrong' ? 'active' : ''}" data-view="wrong">${icon('book')}<span>오답 목록</span><b>${notes.length}</b></button>
        <button class="${activeView === 'review' ? 'active' : ''}" data-view="review">${icon('refresh')}<span>복습하기</span></button>
        <button data-toast="준비 중인 기능입니다">${icon('chart')}<span>학습 통계</span></button>
      </nav>
      <div class="sidebar-bottom">
        <div class="streak"><span>🔥</span><div><strong>7일 연속</strong><small>학습 중이에요</small></div></div>
        <div class="profile"><div class="avatar">김</div><div><strong>김민준</strong><small>프리미엄</small></div>${icon('more')}</div>
      </div>
    </aside>
    <main>
      <header>
        <div class="mobile-brand"><div class="brand-mark">O</div><strong>오답노트</strong></div>
        <div class="search"><span>${icon('search')}</span><input id="search" value="${escapeHtml(searchQuery)}" placeholder="문제, 과목 검색..."></div>
        <div class="header-actions"><button class="icon-btn" data-toast="새로운 알림이 없습니다">${icon('bell')}</button><button class="add-btn" id="open-modal">${icon('plus')}<span>오답 추가</span></button></div>
      </header>
      <div class="content">${renderContent()}</div>
    </main>
  `
  bindEvents()
}

function renderContent() {
  if (activeView === 'review') return renderReview()
  return renderDashboard()
}

function renderDashboard() {
  const due = notes.filter(n => n.status !== '완료').length
  const completed = notes.filter(n => n.status === '완료').length
  const filtered = notes.filter(note =>
    (categoryFilter === '전체' || note.category === categoryFilter) &&
    (!searchQuery || `${note.title} ${note.category} ${note.question}`.toLowerCase().includes(searchQuery.toLowerCase()))
  )
  const categories = ['전체', ...Array.from(new Set(notes.map(n => n.category)))]

  return `
    <section class="welcome">
      <div><p class="eyebrow">TODAY'S LEARNING</p><h1>오늘도 한 걸음 성장해요 👋</h1></div>
      <div class="date">2026년 12월 23일 <span>수요일</span></div>
    </section>
    <section class="stats">
      <article class="stat-card blue"><div class="stat-icon">${icon('book')}</div><div><span>전체 오답</span><strong>${notes.length}<small>문제</small></strong></div><div class="trend">+12%</div></article>
      <article class="stat-card purple"><div class="stat-icon">${icon('refresh')}</div><div><span>복습 필요</span><strong>${due}<small>문제</small></strong></div><div class="progress-ring">D</div></article>
      <article class="stat-card green"><div class="stat-icon">${icon('chart')}</div><div><span>복습 완료</span><strong>${completed}<small>문제</small></strong></div><div class="mini-bars"><i></i><i></i><i></i><i></i><i></i></div></article>
    </section>
    <section class="main-grid">
      <div class="notes-section">
        <div class="section-heading"><div><h2>${activeView === 'wrong' ? '오답 목록' : '최근 오답'}</h2><p>틀린 문제를 다시 확인하고 확실히 이해하세요</p></div><button class="text-btn" id="view-all">전체 보기 ${icon('chevron')}</button></div>
        <div class="filters">${categories.map(category => `<button class="${categoryFilter === category ? 'active' : ''}" data-category="${category}">${category}</button>`).join('')}</div>
        <div class="note-list">
          ${filtered.length ? filtered.slice(0, activeView === 'wrong' ? 20 : 4).map(renderNoteCard).join('') : '<div class="empty">검색 결과가 없습니다.</div>'}
        </div>
      </div>
      <aside class="review-panel">
        <div class="review-card">
          <div class="review-card-head"><div><p>오늘의 복습</p><h3>${due}문제 남음</h3></div><div class="target-ring"><strong>${due ? Math.round(completed / Math.max(notes.length, 1) * 100) : 100}%</strong></div></div>
          <div class="review-days">${['월','화','수','목','금','토','일'].map((day, i) => `<div class="${i < 5 ? 'done' : i === 5 ? 'today' : ''}"><span>${day}</span><b>${i < 5 ? '✓' : i === 5 ? '6' : '0'}</b></div>`).join('')}</div>
          <button class="review-btn" id="start-review">${icon('refresh')} 복습 시작하기</button>
        </div>
        <div class="exam-card">
          <div class="exam-head"><div><p>목표 시험</p><h3>정보보안기사</h3></div><button>${icon('more')}</button></div>
          <div class="exam-progress"><div><span>D-42</span><strong>68%</strong></div><div class="bar"><i></i></div></div>
          <p>시험일까지 꾸준히 복습하세요</p>
        </div>
      </aside>
    </section>
  `
}

function renderNoteCard(note: WrongNote) {
  return `
    <article class="note-card" data-id="${note.id}">
      <div class="note-accent" style="background:${note.accent}"></div>
      <div class="note-body">
        <div class="note-meta"><span class="category" style="color:${note.accent};background:${note.accent}14">${note.category}</span><span>${note.exam}</span></div>
        <h3>${escapeHtml(note.title)}</h3>
        <p>${escapeHtml(note.question)}</p>
      </div>
      <div class="note-status"><span class="status ${note.status === '완료' ? 'complete' : note.status === '복습 중' ? 'studying' : 'need'}">${note.status}</span><small>틀린 횟수 <strong>${note.wrongCount}회</strong></small></div>
      <button class="more-btn" data-menu="${note.id}" aria-label="옵션">${icon('more')}</button>
    </article>
  `
}

function renderReview() {
  const dueNotes = notes.filter(n => n.status !== '완료')
  if (!dueNotes.length) return `<div class="review-empty"><div>🎉</div><h1>모든 복습을 완료했어요!</h1><p>새 오답을 추가하거나 다음 학습을 시작하세요.</p></div>`
  const note = dueNotes[0]
  return `
    <section class="review-view">
      <div class="review-top"><button class="text-btn" id="back-dashboard">← 대시보드</button><div><strong>복습 진행</strong><span>${notes.filter(n => n.status === '완료').length + 1} / ${notes.length}</span></div></div>
      <article class="review-question">
        <div class="review-tags"><span>${note.category}</span><span>${note.exam}</span></div>
        <h1>${escapeHtml(note.question)}</h1>
        <div class="answer-box"><span>나의 오답</span><strong>${escapeHtml(note.answer)}</strong></div>
        <details><summary>정답 및 해설 보기</summary><p>${escapeHtml(note.explanation)}</p></details>
        <div class="review-actions"><button class="wrong-answer" data-result="again">아직 어려워요</button><button class="correct-answer" data-result="done">복습 완료</button></div>
      </article>
    </section>
  `
}

function bindEvents() {
  document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button => button.addEventListener('click', () => {
    activeView = button.dataset.view as typeof activeView
    render()
  }))
  document.querySelectorAll<HTMLButtonElement>('[data-toast]').forEach(button => button.addEventListener('click', () => showToast(button.dataset.toast || '')))
  document.querySelector<HTMLInputElement>('#search')?.addEventListener('input', event => {
    searchQuery = (event.target as HTMLInputElement).value
    if (activeView === 'dashboard' || activeView === 'wrong') render()
  })
  document.querySelector<HTMLButtonElement>('#open-modal')?.addEventListener('click', openModal)
  document.querySelector<HTMLButtonElement>('#view-all')?.addEventListener('click', () => { activeView = 'wrong'; render() })
  document.querySelectorAll<HTMLButtonElement>('[data-category]').forEach(button => button.addEventListener('click', () => {
    categoryFilter = button.dataset.category || '전체'
    render()
  }))
  document.querySelector<HTMLButtonElement>('#start-review')?.addEventListener('click', () => { activeView = 'review'; render() })
  document.querySelector<HTMLButtonElement>('#back-dashboard')?.addEventListener('click', () => { activeView = 'dashboard'; render() })
  document.querySelectorAll<HTMLButtonElement>('[data-result]').forEach(button => button.addEventListener('click', () => {
    const note = notes.find(n => n.status !== '완료')
    if (!note) return
    if (button.dataset.result === 'done') {
      note.status = '완료'
      showToast('복습을 완료했습니다!')
    } else {
      note.status = '복습 중'
      note.wrongCount += 1
      showToast('복습 목록에 다시 추가했습니다')
    }
    persist()
    render()
  }))
  document.querySelectorAll<HTMLButtonElement>('[data-menu]').forEach(button => button.addEventListener('click', event => {
    event.stopPropagation()
    const note = notes.find(n => n.id === Number(button.dataset.menu))
    if (!note) return
    note.status = note.status === '완료' ? '복습 필요' : '완료'
    persist()
    showToast(note.status === '완료' ? '복습 완료로 표시했습니다' : '복습 필요로 되돌렸습니다')
    render()
  }))
}

function openModal() {
  const overlay = document.createElement('div')
  overlay.className = 'modal-overlay'
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-head"><div><p>새 오답 기록</p><h2>틀린 문제를 추가하세요</h2></div><button id="close-modal">×</button></div>
      <form id="note-form">
        <label>문제 제목<input name="title" required placeholder="예: 정보보안기사 실기"></label>
        <div class="form-row"><label>과목<input name="category" required placeholder="예: 정보보안"></label><label>시험 구분<input name="exam" required placeholder="예: 2025년 기출"></label></div>
        <label>문제 내용<textarea name="question" required rows="3" placeholder="틀린 문제를 입력하세요"></textarea></label>
        <label>선택한 오답<input name="answer" required placeholder="예: C. 해당 없음"></label>
        <label>정답 해설<textarea name="explanation" required rows="3" placeholder="이 문제의 핵심 개념과 해설을 기록하세요"></textarea></label>
        <div class="modal-actions"><button type="button" id="cancel-modal">취소</button><button type="submit" class="submit-btn">오답 추가</button></div>
      </form>
    </div>
  `
  document.body.appendChild(overlay)
  document.querySelector<HTMLButtonElement>('#close-modal')?.addEventListener('click', closeModal)
  document.querySelector<HTMLButtonElement>('#cancel-modal')?.addEventListener('click', closeModal)
  overlay.addEventListener('click', event => { if (event.target === overlay) closeModal() })
  document.querySelector<HTMLFormElement>('#note-form')?.addEventListener('submit', event => {
    event.preventDefault()
    const form = event.target as HTMLFormElement
    const data = new FormData(form)
    notes.unshift({
      id: Date.now(),
      title: String(data.get('title')),
      category: String(data.get('category')),
      exam: String(data.get('exam')),
      question: String(data.get('question')),
      answer: String(data.get('answer')),
      explanation: String(data.get('explanation')),
      status: '복습 필요',
      wrongCount: 1,
      date: new Date().toISOString().slice(0, 10),
      accent: '#5b78f6',
    })
    persist()
    closeModal()
    showToast('새 오답이 추가되었습니다')
    render()
  })
  document.querySelector<HTMLInputElement>('input[name="title"]')?.focus()
}

function closeModal() {
  document.querySelector('.modal-overlay')?.remove()
}

function showToast(message: string) {
  const toast = document.createElement('div')
  toast.className = 'toast'
  toast.textContent = message
  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 2400)
}

render()
