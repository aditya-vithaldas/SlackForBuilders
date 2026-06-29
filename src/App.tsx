import { useState, type MouseEvent } from 'react'
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronDown,
  Code2,
  ExternalLink,
  Hash,
  Image,
  Link2,
  MessageSquare,
  Plus,
  Save,
  Search,
  Send,
  Settings,
  Sparkles,
  StickyNote,
  Upload,
  Target,
  X,
} from 'lucide-react'
import './App.css'

type Goal = {
  id: string
  name: string
  outcome: string
  metricLabel: string
  metricValue: string
  actual: string
  target: string
  targetBy: string
  actualLevel: number
  targetLevel: number
}

type Message = {
  author: string
  role: string
  time: string
  tone: string
  body: string
  replies?: number
}

type SubGoal = {
  title: string
  status: string
  summary: string
  ux: string[]
  metricLabel: string
  metricValue: string
  target: string
  targetBy: string
  customerFeedbackSummary: string
  customerFeedbackSource: {
    label: string
    href: string
  }
  customerFeedback: CustomerFeedback[]
  debateItems: DebateItem[]
  workInProgress: WorkItem[]
  completedWork: WorkItem[]
  links: string[]
}

type CustomerFeedback = {
  sentiment: 'positive' | 'negative'
  text: string
  respondents: number
}

type WorkItem = {
  title: string
  completion: number
  checkedIn: string
  owner: string
}

type DebateItem = {
  title: string
  owner: string
  prompt: string
  replies: number
}

type MockShareState = 'private' | 'saved' | 'published' | 'complete'

type MockPin = {
  x: number
  y: number
}

type UnmappedGoal = {
  title: string
  source: string
  why: string
}

const channels = [
  { name: 'surface-chat', count: 12 },
  { name: 'product-drift', count: 4 },
  { name: 'build-room', count: 7 },
  { name: 'research-feed', count: 2 },
]

const goals: Goal[] = [
  {
    id: 'context',
    name: 'Reduce context loss',
    outcome: 'Keep decisions and useful context findable without interrupting discussion.',
    metricLabel: 'Repeated decisions',
    metricValue: '-28%',
    actual: '29',
    target: '24',
    targetBy: 'Aug 30',
    actualLevel: 70,
    targetLevel: 88,
  },
  {
    id: 'convergence',
    name: 'Make convergence visible',
    outcome: 'Let useful conversations become decisions only when the shape is clear.',
    metricLabel: 'Threads ready',
    metricValue: '5',
    actual: '5',
    target: '9',
    targetBy: 'Jul 12',
    actualLevel: 56,
    targetLevel: 92,
  },
  {
    id: 'build-loop',
    name: 'Close the build loop',
    outcome: 'Show what changed and what was tested where the decision happened.',
    metricLabel: 'Builds with proof',
    metricValue: '2',
    actual: '2',
    target: '5',
    targetBy: 'Jul 19',
    actualLevel: 40,
    targetLevel: 84,
  },
]

const subGoals: SubGoal[] = [
  {
    title: 'Make nudges calm and specific',
    status: 'Draft',
    summary: 'Suggest action only when a focused part of the conversation is ready.',
    ux: ['One cue at a time.', 'Attach to a small message range.', 'Let people review it later.'],
    metricLabel: 'Interruptive prompts',
    metricValue: '-18%',
    target: '-40%',
    targetBy: 'Aug 15',
    customerFeedbackSummary: 'Users like calm cues when they explain themselves and can be deferred; the biggest concern is interruption during early brainstorming.',
    customerFeedbackSource: {
      label: 'June nudge research',
      href: 'https://example.com/research/june-nudge-feedback',
    },
    customerFeedback: [
      { sentiment: 'negative', text: 'Early prompts interrupt brainstorming.', respondents: 18 },
      { sentiment: 'positive', text: 'Small cues feel acceptable if easy to ignore.', respondents: 11 },
      { sentiment: 'negative', text: 'Teams miss why a suggestion appeared.', respondents: 9 },
      { sentiment: 'positive', text: 'Review-later behavior feels safer.', respondents: 7 },
      { sentiment: 'negative', text: 'The cue needs a clear reason before anyone trusts it.', respondents: 6 },
    ],
    debateItems: [
      {
        title: 'Should cue reasons show inline?',
        owner: 'Kiran',
        prompt: 'Inline rationale is helpful, but may make the cue feel heavier than the moment needs.',
        replies: 8,
      },
      {
        title: 'When should dismissed cues return?',
        owner: 'Nia',
        prompt: 'Memory is useful, but teams need a way to revive a cue after the thread settles.',
        replies: 5,
      },
    ],
    workInProgress: [
      { title: 'Hover cue copy and affordance', completion: 62, checkedIn: 'Checked in 18m ago', owner: 'Kiran' },
      { title: 'Marked message range drawer', completion: 44, checkedIn: 'Checked in today', owner: 'Nia' },
      { title: 'Dismissed cue memory', completion: 28, checkedIn: 'Needs check-in', owner: 'Dev' },
    ],
    completedWork: [
      { title: 'Collapsed cue baseline', completion: 100, checkedIn: 'Yesterday', owner: 'Kiran' },
      { title: 'Conversation range sample', completion: 100, checkedIn: '2 days ago', owner: 'Nia' },
    ],
    links: ['Figma cue states', 'Conversation samples', 'Nudge copy draft'],
  },
  {
    title: 'Clarify goal context without crowding chat',
    status: 'Discussing',
    summary: 'Keep goal context accessible but out of the main conversation path.',
    ux: ['Use a tiny cue in chat.', 'Open details in a side nav.', 'Keep metrics compact.'],
    metricLabel: 'Goal lookups',
    metricValue: '11',
    target: '24',
    targetBy: 'Jul 30',
    customerFeedbackSummary: 'Goal context is working best as a quiet orientation layer; participants reject anything that reads like a dashboard inside chat.',
    customerFeedbackSource: {
      label: 'Goal cue study',
      href: 'https://example.com/research/goal-cue-study',
    },
    customerFeedback: [
      { sentiment: 'positive', text: 'Goal cue helps orientation without leaving chat.', respondents: 13 },
      { sentiment: 'negative', text: 'Large headers feel like dashboards.', respondents: 10 },
      { sentiment: 'positive', text: 'Side nav is preferred for deeper context.', respondents: 8 },
      { sentiment: 'negative', text: 'Metric detail should not compete with the conversation.', respondents: 7 },
      { sentiment: 'positive', text: 'A tiny cue makes it easier to rejoin after time away.', respondents: 6 },
    ],
    debateItems: [
      {
        title: 'Where should metric detail live?',
        owner: 'Maya',
        prompt: 'The cue needs enough signal to orient people, but richer metric context may belong in the side nav only.',
        replies: 6,
      },
      {
        title: 'Should unmapped items be visible by default?',
        owner: 'Dev',
        prompt: 'The team wants drift surfaced, but not in a way that makes every message feel audited.',
        replies: 4,
      },
    ],
    workInProgress: [
      { title: 'Goal cue hover state', completion: 72, checkedIn: 'Checked in today', owner: 'Kiran' },
      { title: 'Metric line graph polish', completion: 51, checkedIn: 'Checked in 1h ago', owner: 'Maya' },
      { title: 'Unmapped collapsed state', completion: 36, checkedIn: 'Needs check-in', owner: 'Dev' },
    ],
    completedWork: [
      { title: 'Side-nav entry behavior', completion: 100, checkedIn: 'Yesterday', owner: 'Nia' },
      { title: 'Tiny goal cue placement', completion: 100, checkedIn: '2 days ago', owner: 'Kiran' },
    ],
    links: ['Header exploration', 'Goal cue rationale', 'Metric copy notes'],
  },
  {
    title: 'Keep UI/UX inside the sub-goal',
    status: 'Sub-goal',
    summary: 'When a thread becomes formal, its experience direction lives there.',
    ux: ['Show latest UX state.', 'Keep tests and architecture secondary.', 'Attach proof to the sub-goal.'],
    metricLabel: 'Proof cards',
    metricValue: '2',
    target: '5',
    targetBy: 'Jul 19',
    customerFeedbackSummary: 'Reviewers trust generated builds when proof, mocks, and open questions live with the sub-goal instead of scattering across channels.',
    customerFeedbackSource: {
      label: 'Build proof interviews',
      href: 'https://example.com/research/build-proof-interviews',
    },
    customerFeedback: [
      { sentiment: 'negative', text: 'Generated builds feel risky without proof.', respondents: 16 },
      { sentiment: 'positive', text: 'Mocks beside discussion help review speed.', respondents: 12 },
      { sentiment: 'negative', text: 'Test notes get lost outside the sub-goal.', respondents: 6 },
      { sentiment: 'positive', text: 'Seeing what changed next to the decision makes review faster.', respondents: 9 },
      { sentiment: 'negative', text: 'People still need a place to challenge the direction before it ships.', respondents: 5 },
    ],
    debateItems: [
      {
        title: 'What proof is enough before shipping?',
        owner: 'Nia',
        prompt: 'Screenshots and test notes may be enough for small changes, but generated flows need stronger proof.',
        replies: 9,
      },
      {
        title: 'Should mocks require agreement?',
        owner: 'Dev',
        prompt: 'The group needs to challenge direction without turning every mock into a formal approval gate.',
        replies: 7,
      },
    ],
    workInProgress: [
      { title: 'Build proof summary', completion: 58, checkedIn: 'Checked in 32m ago', owner: 'Nia' },
      { title: 'Mocks beside thread', completion: 46, checkedIn: 'Checked in today', owner: 'Kiran' },
      { title: 'Review notes attachment', completion: 21, checkedIn: 'Needs check-in', owner: 'Maya' },
    ],
    completedWork: [
      { title: 'Sub-goal conversation shell', completion: 100, checkedIn: 'Yesterday', owner: 'Dev' },
      { title: 'Right rail evidence layout', completion: 100, checkedIn: '2 days ago', owner: 'Kiran' },
    ],
    links: ['Proof card mock', 'Build evidence examples', 'Review checklist'],
  },
]

const subGoalConversation: Message[] = [
  {
    author: 'Kiran',
    role: 'Design',
    time: '10:08 AM',
    tone: 'teal',
    body: 'For this sub-goal, I want the nudge to feel more like a bookmark than a command. It should not break the thinking flow.',
    replies: 2,
  },
  {
    author: 'Nia',
    role: 'Eng',
    time: '10:13 AM',
    tone: 'amber',
    body: 'We can start with a marked message range and a build request, then let Claude produce the drawer behavior behind it.',
    replies: 4,
  },
  {
    author: 'Dev',
    role: 'Founder',
    time: '10:17 AM',
    tone: 'green',
    body: 'Mark the cue states first: closed, hover, expanded, and dismissed. Then ask Claude to build those exactly.',
    replies: 1,
  },
]

const mockCards = [
  {
    title: 'Collapsed cue',
    note: 'Tiny goal cue beside the chat header, no page shift.',
  },
  {
    title: 'Side nav open',
    note: 'Goal, metric, sub-goals, and a quiet unmapped row.',
  },
]

const unmappedGoals: UnmappedGoal[] = [
  {
    title: 'Preserve thinking flow',
    source: 'Maya + Kiran discussion',
    why: 'Several messages are about avoiding interruption, but this is not mapped to a goal yet.',
  },
  {
    title: 'Sub-goal ownership model',
    source: 'Nia thread',
    why: 'The conversation mentions when something becomes formal, but ownership is still unresolved.',
  },
  {
    title: 'Experience proof standards',
    source: 'Dev message',
    why: 'UI/UX proof is being discussed, but no goal owns what good proof means.',
  },
]

const messages: Message[] = [
  {
    author: 'Maya',
    role: 'PM',
    time: '9:16 AM',
    tone: 'berry',
    body: 'The messy part is valuable. I want the team to riff freely, then see when the conversation has enough signal to become a goal, metric, or solution.',
    replies: 6,
  },
  {
    author: 'Kiran',
    role: 'Design',
    time: '9:19 AM',
    tone: 'teal',
    body: 'Goals should feel ambient, not like the app is constantly steering the room. Maybe the right side tells us what is aligned and what is drifting.',
    replies: 3,
  },
  {
    author: 'Nia',
    role: 'Eng',
    time: '9:24 AM',
    tone: 'amber',
    body: 'If a cluster is clearly about the goal, the product can quietly remember that. I do not want it yelling at us while we are still thinking.',
    replies: 9,
  },
  {
    author: 'Dev',
    role: 'Founder',
    time: '9:31 AM',
    tone: 'green',
    body: 'When a thread becomes a sub-goal, UI/UX should live inside that sub-goal. It should not become some separate build tab that everyone has to track.',
    replies: 11,
  },
]

function avatarInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
}

function App() {
  const [goalNavOpen, setGoalNavOpen] = useState(false)
  const [activeGoalId] = useState('context')
  const [expandedSubGoal, setExpandedSubGoal] = useState<number | null>(null)
  const [activeSubGoalIndex, setActiveSubGoalIndex] = useState<number | null>(null)
  const [unmappedOpen, setUnmappedOpen] = useState(false)
  const [customerFeedbackOpen, setCustomerFeedbackOpen] = useState(false)
  const [workOpen, setWorkOpen] = useState(false)
  const [mocksOpen, setMocksOpen] = useState(false)
  const [linksOpen, setLinksOpen] = useState(false)
  const [activeMockIndex, setActiveMockIndex] = useState<number | null>(null)
  const [mockComment, setMockComment] = useState('')
  const [mockDraftGenerated, setMockDraftGenerated] = useState(false)
  const [mockShareState, setMockShareState] = useState<MockShareState>('private')
  const [mockIteration, setMockIteration] = useState(0)
  const [mockPin, setMockPin] = useState<MockPin | null>(null)
  const activeGoal = goals.find((goal) => goal.id === activeGoalId) ?? goals[0]
  const activeSubGoal = activeSubGoalIndex === null ? null : subGoals[activeSubGoalIndex]
  const activeMock = activeMockIndex === null ? null : mockCards[activeMockIndex]
  const inSubGoal = Boolean(activeSubGoal)
  const goalChartActualX = 8 + activeGoal.actualLevel * 1.24
  const goalChartTargetX = 8 + activeGoal.targetLevel * 1.24
  const feedbackCounts = activeSubGoal?.customerFeedback.reduce(
    (counts, item) => ({
      ...counts,
      [item.sentiment]: counts[item.sentiment] + 1,
    }),
    { positive: 0, negative: 0 } as Record<CustomerFeedback['sentiment'], number>,
  ) ?? { positive: 0, negative: 0 }
  const activeWorkCount = activeSubGoal
    ? activeSubGoal.workInProgress.length + activeSubGoal.debateItems.length
    : 0

  function resetMockReview() {
    setActiveMockIndex(null)
    setMockComment('')
    setMockDraftGenerated(false)
    setMockShareState('private')
    setMockIteration(0)
    setMockPin(null)
  }

  function enterSubGoal(index: number) {
    setActiveSubGoalIndex(index)
    setGoalNavOpen(false)
    setExpandedSubGoal(null)
    setCustomerFeedbackOpen(false)
    setWorkOpen(false)
    setMocksOpen(false)
    setLinksOpen(false)
    resetMockReview()
    window.scrollTo(0, 0)
  }

  function leaveSubGoal() {
    setActiveSubGoalIndex(null)
    setCustomerFeedbackOpen(false)
    setWorkOpen(false)
    setMocksOpen(false)
    setLinksOpen(false)
    resetMockReview()
    window.scrollTo(0, 0)
  }

  function openMockReview(index: number) {
    setActiveMockIndex(index)
    setMockComment('')
    setMockDraftGenerated(false)
    setMockShareState('private')
    setMockIteration(0)
    setMockPin(null)
  }

  function placeMockComment(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100

    setMockPin({
      x: Math.min(Math.max(x, 8), 92),
      y: Math.min(Math.max(y, 10), 86),
    })
    setMockShareState('private')
    setMockDraftGenerated(false)
  }

  function regenerateMock() {
    if (!mockComment.trim() || !mockPin) {
      return
    }

    setMockDraftGenerated(true)
    setMockShareState('private')
    setMockIteration((iteration) => iteration + 1)
  }

  return (
    <div className={`chat-shell ${goalNavOpen ? 'has-goal-nav' : ''} ${inSubGoal ? 'has-subgoal' : ''}`}>
      <aside className="workspace-rail" aria-label="Workspaces">
        <button className="workspace-mark is-active" type="button" title="Surface">
          S
        </button>
        <button className="rail-icon is-active" type="button" title="Messages">
          <MessageSquare size={18} />
        </button>
        <button className="rail-icon" type="button" title="Goals" onClick={() => setGoalNavOpen(true)}>
          <Target size={18} />
        </button>
        <button className="rail-icon" type="button" title="Builds">
          <Code2 size={18} />
        </button>
        <button className="rail-icon rail-bottom" type="button" title="Settings">
          <Settings size={18} />
        </button>
      </aside>

      <aside className="channel-sidebar" aria-label="Navigation">
        <div className="workspace-header">
          <div>
            <p className="eyebrow">Surface</p>
            <h1>Product Room</h1>
          </div>
          <button className="icon-button subtle" type="button" title="Workspace menu">
            <ChevronDown size={17} />
          </button>
        </div>

        <div className="sidebar-search">
          <Search size={16} />
          <span>Search conversations</span>
        </div>

        <nav className="nav-section" aria-label="Channels">
          <div className="section-label">
            <span>Channels</span>
            <button className="tiny-button" type="button" title="Add channel">
              <Plus size={14} />
            </button>
          </div>
          {channels.map((channel, index) => (
            <button className={`nav-item ${index === 0 ? 'is-active' : ''}`} key={channel.name} type="button">
              <Hash size={15} />
              <span>{channel.name}</span>
              <strong>{channel.count}</strong>
            </button>
          ))}
        </nav>
      </aside>

      <main className={`conversation ${activeSubGoal ? 'subgoal-conversation' : ''}`} aria-label="Conversation">
        {activeSubGoal ? (
          <>
            <header className="subgoal-header">
              <button className="back-link" type="button" onClick={leaveSubGoal}>
                <ArrowLeft size={15} />
                Chat
              </button>
              <div className="subgoal-title">
                <p className="eyebrow">Sub-goal</p>
                <h2>{activeSubGoal.title}</h2>
              </div>
              <div className="subgoal-metric">
                <span>{activeSubGoal.metricLabel}</span>
                <strong>{activeSubGoal.metricValue}</strong>
                <em>target {activeSubGoal.target} by {activeSubGoal.targetBy}</em>
              </div>
            </header>

            <section className="subgoal-content">
              <div className="subgoal-chat">
                <div className="section-mini-heading">
                  <h3>Conversation</h3>
                  <span>{subGoalConversation.length} updates</span>
                </div>
                {subGoalConversation.map((message) => (
                  <article className="message-row" key={`${message.author}-${message.time}`}>
                    <div className={`avatar ${message.tone}`}>{avatarInitials(message.author)}</div>
                    <div className="message-body">
                      <div className="message-meta">
                        <strong>{message.author}</strong>
                        <span>{message.role}</span>
                        <time>{message.time}</time>
                      </div>
                      <p>{message.body}</p>
                      {message.replies && (
                        <div className="message-footer">
                          <button type="button">{message.replies} replies</button>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : (
          <>
            <header className="conversation-header">
              <div className="channel-title">
                <div className="channel-symbol">
                  <Hash size={18} />
                </div>
                <div>
                  <h2>surface-chat</h2>
                  <p>37 people</p>
                </div>
              </div>

              <button className="goal-cue" type="button" onClick={() => setGoalNavOpen((open) => !open)}>
                <Target size={14} />
                Goal cue
                <span>{activeGoal.name}</span>
              </button>
            </header>

            <section className="message-stream">
              <div className="date-divider">
                <span>Today</span>
              </div>

              {messages.map((message, index) => (
                <article className="message-row" key={`${message.author}-${message.time}`}>
                  <div className={`avatar ${message.tone}`}>{avatarInitials(message.author)}</div>
                  <div className="message-body">
                    <div className="message-meta">
                      <strong>{message.author}</strong>
                      <span>{message.role}</span>
                      <time>{message.time}</time>
                    </div>
                    <p>{message.body}</p>
                    {message.replies && (
                      <div className="message-footer">
                        <button type="button">{message.replies} replies</button>
                        {index === 1 && (
                          <button className="quiet-cue" type="button" onClick={() => setGoalNavOpen(true)}>
                            relates to goal
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </section>

            <footer className="composer">
              <div className="composer-tools">
                <button type="button" title="Add attachment">
                  <Plus size={17} />
                </button>
                <button type="button" title="Link">
                  <Link2 size={17} />
                </button>
                <button type="button" title="Ask AI">
                  <Bot size={17} />
                </button>
              </div>
              <div className="composer-input">
                <span>Message surface-chat</span>
              </div>
              <button className="send-button" type="button" title="Send">
                <Send size={17} />
              </button>
            </footer>
          </>
        )}
      </main>

      {activeSubGoal && (
        <aside className="experience-rail" aria-label="Build and experience">
          <section className="experience-card">
            <p className="eyebrow">Outcome</p>
            <h3>{activeSubGoal.summary}</h3>
          </section>

          <section className="experience-card metric-quiet-card">
            <p className="eyebrow">Metric</p>
            <div className="side-metric">
              <strong>{activeSubGoal.metricValue}</strong>
              <span>{activeSubGoal.metricLabel}</span>
              <em>target {activeSubGoal.target} by {activeSubGoal.targetBy}</em>
            </div>
          </section>

          <section className={`experience-card feedback-card ${customerFeedbackOpen ? 'is-open' : ''}`}>
            <div className="rail-section-head">
              <div>
                <p className="eyebrow">Customer feedback</p>
                <div className="rail-counts">
                  <span className="count-pill positive">{feedbackCounts.positive} positive</span>
                  <span className="count-pill negative">{feedbackCounts.negative} negative</span>
                </div>
              </div>
              <button type="button" onClick={() => setCustomerFeedbackOpen((open) => !open)}>
                {customerFeedbackOpen ? 'Hide' : 'Details'}
                <ChevronDown size={13} />
              </button>
            </div>
            {customerFeedbackOpen && (
              <div className="feedback-expanded">
                <p className="feedback-top-summary">{activeSubGoal.customerFeedbackSummary}</p>
                <div className="feedback-list">
                  {activeSubGoal.customerFeedback.slice(0, 5).map((item) => (
                    <article className={`feedback-item ${item.sentiment}`} key={item.text}>
                      <span>{item.sentiment === 'positive' ? '+' : '-'}</span>
                      <p>&ldquo;{item.text}&rdquo;</p>
                      <em>{item.respondents} people</em>
                    </article>
                  ))}
                </div>
                <a
                  className="see-more-link"
                  href={activeSubGoal.customerFeedbackSource.href}
                  rel="noreferrer"
                  target="_blank"
                >
                  See more in {activeSubGoal.customerFeedbackSource.label}
                  <ExternalLink size={13} />
                </a>
              </div>
            )}
          </section>

          <section className={`experience-card work-card ${workOpen ? 'is-open' : ''}`}>
            <div className="rail-section-head">
              <div>
                <p className="eyebrow">Work</p>
                <div className="rail-counts">
                  <span className="count-pill">{activeWorkCount} active</span>
                  <span className="count-pill debate">{activeSubGoal.debateItems.length} in debate</span>
                  <span className="count-pill done">{activeSubGoal.completedWork.length} done</span>
                </div>
              </div>
              <button type="button" onClick={() => setWorkOpen((open) => !open)}>
                {workOpen ? 'Hide' : 'Details'}
                <ChevronDown size={13} />
              </button>
            </div>
            {workOpen && (
              <>
                <div className="work-group">
                  <div className="work-group-heading">
                    <p className="eyebrow">In debate</p>
                    <span>{activeSubGoal.debateItems.length}</span>
                  </div>
                  <div className="work-list">
                    {activeSubGoal.debateItems.map((item) => (
                      <article className="work-item debate-item" key={item.title}>
                        <div className="work-item-top">
                          <strong>{item.title}</strong>
                          <span className="person-pill">{item.owner}</span>
                        </div>
                        <p>{item.prompt}</p>
                        <div className="debate-footer">
                          <span>{item.replies} replies</span>
                          <button type="button">Join debate</button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="work-group">
                  <div className="work-group-heading">
                    <p className="eyebrow">WIP</p>
                    <span>{activeSubGoal.workInProgress.length}</span>
                  </div>
                  <div className="work-list">
                    {activeSubGoal.workInProgress.map((item) => (
                      <article className="work-item" key={item.title}>
                        <div className="work-item-top">
                          <strong>{item.title}</strong>
                          <span className="person-pill">{item.owner}</span>
                        </div>
                        <div className="work-progress" aria-hidden="true">
                          <span style={{ width: `${item.completion}%` }} />
                        </div>
                        <div className="work-meta-line">
                          <em>{item.checkedIn}</em>
                          <span>{item.completion}%</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="work-group">
                  <div className="work-group-heading">
                    <p className="eyebrow">Done</p>
                    <span>{activeSubGoal.completedWork.length}</span>
                  </div>
                  <div className="work-list">
                    {activeSubGoal.completedWork.map((item) => (
                      <article className="work-item is-complete" key={item.title}>
                        <div className="work-item-top">
                          <strong>{item.title}</strong>
                          <span className="person-pill">{item.owner}</span>
                        </div>
                        <div className="work-progress" aria-hidden="true">
                          <span style={{ width: `${item.completion}%` }} />
                        </div>
                        <div className="work-meta-line">
                          <em>{item.checkedIn}</em>
                          <span>{item.completion}%</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>

          <section className={`experience-card mocks-card ${mocksOpen ? 'is-open' : ''}`}>
            <div className="rail-section-head">
              <div>
                <p className="eyebrow">Mocks</p>
                <div className="rail-counts">
                  <span className="count-pill">{mockCards.length} mocks</span>
                </div>
              </div>
              <button type="button" onClick={() => setMocksOpen((open) => !open)}>
                {mocksOpen ? 'Hide' : 'Details'}
                <ChevronDown size={13} />
              </button>
            </div>
            {mocksOpen && (
              <div className="side-mock-list">
                {mockCards.map((mock, index) => (
                  <button
                    className={`side-mock ${activeMockIndex === index ? 'is-active' : ''}`}
                    key={mock.title}
                    onClick={() => openMockReview(index)}
                    type="button"
                  >
                    <div className="side-mock-preview" aria-hidden="true">
                      <Image size={14} />
                      <span />
                      <span />
                    </div>
                    <div>
                      <strong>{mock.title}</strong>
                      <p>{mock.note}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className={`experience-card links-card ${linksOpen ? 'is-open' : ''}`}>
            <div className="rail-section-head">
              <div>
                <p className="eyebrow">Links</p>
                <div className="rail-counts">
                  <span className="count-pill">{activeSubGoal.links.length} links</span>
                </div>
              </div>
              <button type="button" onClick={() => setLinksOpen((open) => !open)}>
                {linksOpen ? 'Hide' : 'Details'}
                <ChevronDown size={13} />
              </button>
            </div>
            {linksOpen && (
              <div className="link-list">
                {activeSubGoal.links.map((item) => (
                  <button key={item} type="button">
                    <Link2 size={13} />
                    <span>{item}</span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="experience-card claude-thread">
            <p className="eyebrow">Build conversation</p>
            <article>
              <strong>Dev</strong>
              <p>@claude build this out from the outcome, metric, customer feedback, and mocks above.</p>
            </article>
          </section>
        </aside>
      )}

      {goalNavOpen && (
        <aside className="goal-side-nav" aria-label="Goal details">
          <header className="goal-nav-header">
            <div>
              <p className="eyebrow">Goal</p>
              <h2>{activeGoal.name}</h2>
            </div>
            <button className="icon-button" type="button" title="Close goal nav" onClick={() => setGoalNavOpen(false)}>
              <X size={17} />
            </button>
          </header>

          <section className="goal-nav-section">
            <p>{activeGoal.outcome}</p>
          </section>

          <section className="metric-card">
            <div className="metric-card-top">
              <div>
                <span>Metric</span>
                <strong>{activeGoal.metricValue}</strong>
                <p>{activeGoal.metricLabel}</p>
              </div>
              <div className="metric-line-chart" aria-label={`${activeGoal.metricLabel} actual ${activeGoal.actual}, target ${activeGoal.target} by ${activeGoal.targetBy}`}>
                <svg role="presentation" viewBox="0 0 140 52">
                  <line className="chart-grid" x1="8" x2="132" y1="42" y2="42" />
                  <line className="target-line" x1={goalChartTargetX} x2={goalChartTargetX} y1="8" y2="42" />
                  <polyline
                    className="trend-line"
                    points={`8,38 36,34 64,30 ${goalChartActualX},24 ${goalChartTargetX},14`}
                  />
                  <circle className="actual-point" cx={goalChartActualX} cy="24" r="3.4" />
                  <circle className="target-point" cx={goalChartTargetX} cy="14" r="3.4" />
                </svg>
                <div className="metric-chart-labels">
                  <span>Actual {activeGoal.actual}</span>
                  <span>Target {activeGoal.target}</span>
                </div>
                <em>by {activeGoal.targetBy}</em>
              </div>
            </div>
          </section>

          <section className="goal-nav-section">
            <div className="mini-section-heading">
              <h3>Sub-goals</h3>
              <span>{subGoals.length}</span>
            </div>
            <div className="subgoal-list">
              {subGoals.map((subGoal, index) => (
                <button
                  className={`subgoal-row ${expandedSubGoal === index ? 'is-active' : ''}`}
                  key={subGoal.title}
                  onClick={() => enterSubGoal(index)}
                  type="button"
                >
                  <strong>{subGoal.title}</strong>
                  <span>{subGoal.status}</span>
                </button>
              ))}
            </div>
          </section>

          <section className={`goal-nav-section unmapped-quiet ${unmappedOpen ? 'is-open' : ''}`}>
            <button className="unmapped-toggle" type="button" onClick={() => setUnmappedOpen((open) => !open)}>
              <span>{unmappedGoals.length} unmapped items</span>
              <em>{unmappedOpen ? 'Hide' : 'Review'}</em>
            </button>
            {unmappedOpen && (
              <div className="unmapped-list">
                {unmappedGoals.map((item) => (
                  <button className="unmapped-row" key={item.title} title={item.why} type="button">
                    <strong>{item.title}</strong>
                    <span>{item.source}</span>
                    <em>Add to actual goal</em>
                  </button>
                ))}
              </div>
            )}
          </section>
        </aside>
      )}

      {activeMock && (
        <div className="mock-review-shell" role="dialog" aria-modal="true" aria-label={`${activeMock.title} review`}>
          <section className="mock-review-panel">
            <header className="mock-review-header">
              <div>
                <p className="eyebrow">Mock review</p>
                <h2>{activeMock.title}</h2>
              </div>
              <div className="mock-review-actions">
                <span className="mock-iteration">Iteration {Math.max(mockIteration, 1)}</span>
                <span className={`mock-share-state ${mockShareState}`}>
                  {mockShareState === 'complete'
                    ? 'Path complete'
                    : mockShareState === 'published'
                    ? 'Published'
                    : mockShareState === 'saved'
                      ? 'Saved'
                      : 'Private draft'}
                </span>
                <button className="icon-button" type="button" title="Close mock review" onClick={resetMockReview}>
                  <X size={17} />
                </button>
              </div>
            </header>

            <div className="mock-review-body">
              <div
                className={`mock-screen ${mockDraftGenerated ? 'is-regenerated' : ''} ${mockShareState === 'complete' ? 'is-complete' : ''}`}
                aria-label="Mock comment canvas"
              >
                <div className="mock-screen-content" onClick={placeMockComment}>
                  <div className="mock-app-frame">
                    <aside className="mock-app-sidebar" aria-hidden="true">
                      <strong>S</strong>
                      <span />
                      <span />
                      <span />
                    </aside>
                    <main className="mock-app-main">
                      <header className="mock-app-header">
                        <div>
                          <strong>surface-chat</strong>
                          <span>{mockDraftGenerated ? 'reviewing quieter cue state' : activeMock.note}</span>
                        </div>
                        <div className="mock-screen-cue">
                          <Target size={12} />
                          Goal cue
                        </div>
                      </header>
                      <section className="mock-chat-lines">
                        <article>
                          <span className="mock-avatar teal" />
                          <div>
                            <strong>Kiran</strong>
                            <p>The nudge should feel like a bookmark, not a command.</p>
                          </div>
                        </article>
                        <article>
                          <span className="mock-avatar amber" />
                          <div>
                            <strong>Nia</strong>
                            <p>Let the review state stay out of the main thinking flow.</p>
                          </div>
                        </article>
                      </section>
                    </main>
                  </div>

                  {mockPin && (
                    <>
                      <span className="mock-pin-dot" style={{ left: `${mockPin.x}%`, top: `${mockPin.y}%` }} />
                      <div
                        className="mock-post-it"
                        onClick={(event) => event.stopPropagation()}
                        style={{
                          left: `${mockPin.x < 50 ? Math.max(mockPin.x - 30, 3) : Math.min(mockPin.x + 4, 58)}%`,
                          top: `${mockPin.y < 50 ? Math.min(mockPin.y + 4, 68) : Math.max(mockPin.y - 30, 8)}%`,
                        }}
                      >
                        <div className="mock-post-it-header">
                          <span>
                            <StickyNote size={14} />
                            <strong>Comment</strong>
                          </span>
                          <button
                            className="save-comment"
                            type="button"
                            title="Save comment"
                            aria-label="Save comment"
                            disabled={!mockComment.trim()}
                            onClick={regenerateMock}
                          >
                            <CheckCircle2 size={14} />
                          </button>
                        </div>
                        <textarea
                          value={mockComment}
                          onChange={(event) => {
                            setMockComment(event.target.value)
                            setMockShareState('private')
                            setMockDraftGenerated(false)
                          }}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' && !event.shiftKey && mockComment.trim()) {
                              event.preventDefault()
                              regenerateMock()
                            }
                          }}
                          placeholder="Say exactly what should change here."
                        />
                      </div>
                    </>
                  )}

                  {mockDraftGenerated && (
                    <>
                      <div
                        className="mock-change-tag primary"
                        style={mockPin ? { left: `${mockPin.x}%`, top: `${mockPin.y}%` } : undefined}
                      >
                        <Sparkles size={12} />
                        change made here
                      </div>
                      <div className="mock-change-tag secondary">
                        <Sparkles size={12} />
                        iteration saved
                      </div>
                      <div className="mock-draft-badge">Regenerated for you</div>
                    </>
                  )}
                </div>
              </div>

              <aside className="mock-review-side">
                <section className="mock-review-card">
                  <div className="review-card-heading">
                    <p className="eyebrow">Changes</p>
                    <span>{mockDraftGenerated ? `${mockIteration} iteration` : 'Not generated'}</span>
                  </div>
                  <div className="change-list">
                    <div className={mockDraftGenerated ? 'is-done' : ''}>
                      <CheckCircle2 size={14} />
                      <span>Use the exact pinned point as the change anchor.</span>
                    </div>
                    <div className={mockDraftGenerated ? 'is-done' : ''}>
                      <CheckCircle2 size={14} />
                      <span>Move the post-it if the comment point changes.</span>
                    </div>
                    <div className={mockDraftGenerated ? 'is-done' : ''}>
                      <CheckCircle2 size={14} />
                      <span>Tag the generated change on the mock itself.</span>
                    </div>
                  </div>
                </section>

                <section className="mock-review-card">
                  <div className="review-card-heading">
                    <p className="eyebrow">Path</p>
                    <span>{mockShareState === 'complete' ? 'Agreed' : 'Open'}</span>
                  </div>
                  <div className="iteration-rail">
                    <div className={mockPin ? 'is-done' : ''}>
                      <span />
                      <p>Point selected</p>
                    </div>
                    <div className={mockDraftGenerated ? 'is-done' : ''}>
                      <span />
                      <p>Comment saved</p>
                    </div>
                    <div className={mockShareState === 'complete' ? 'is-done' : ''}>
                      <span />
                      <p>Direction agreed</p>
                    </div>
                  </div>
                  <div className="mock-publish-actions">
                    <button type="button" disabled={!mockDraftGenerated} onClick={() => setMockShareState('saved')}>
                      <Save size={14} />
                      Save for me
                    </button>
                    <button
                      className="publish"
                      type="button"
                      disabled={!mockDraftGenerated}
                      onClick={() => setMockShareState('published')}
                    >
                      <Upload size={14} />
                      Publish
                    </button>
                  </div>
                  <button
                    className="complete-path"
                    type="button"
                    disabled={!mockDraftGenerated}
                    onClick={() => setMockShareState('complete')}
                  >
                    <CheckCircle2 size={14} />
                    Complete path
                  </button>
                </section>
              </aside>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
