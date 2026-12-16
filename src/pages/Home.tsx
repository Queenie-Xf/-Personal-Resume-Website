import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Download,
  Github,
  Mail,
  Sparkles,
  X,
  Mountain,
  Plus,
} from 'lucide-react'
import { contact, content, type Lang } from '../content'

import { Ascent } from '../features/climbing/Ascent'
import { Lab, Demo } from '../features/projects/ProjectDemos'
const ids = ['about', 'projects', 'experience', 'skills', 'education']
export default function Home() {
  const [lang, language] = useState<Lang>('zh')
  const zh = lang === 'zh',
    t = content[lang]

  const [preview, focus] = useState(-1)
  const [active, mark] = useState(0)
  const [panel, show] = useState('ask')
  const [answer, ask] = useState(-1)
  const dialog = useRef<HTMLDialogElement>(null)
  const labels = [
    zh ? '关于我' : 'About',
    zh ? '精选项目' : 'Selected work',
    t.experience.title,
    t.skills.title,
    t.education.title,
  ]
  const open = (name: string) => {
    show(name)
    ask(-1)
    dialog.current?.showModal()
  }
  useEffect(() => {
    document.documentElement.lang = zh ? 'zh-CN' : 'en'
    document.title = 'Xiang Fang · Applied AI' + (zh ? ' | 方向' : '')
  }, [zh])
  useEffect(() => {
    const scroll = () =>
      mark(
        innerHeight + scrollY >= document.documentElement.scrollHeight - 3
          ? 4
          : ids.reduce(
              (n, id, i) =>
                (document.getElementById(id)?.getBoundingClientRect().top ??
                  Infinity) <
                innerHeight * 0.32
                  ? i
                  : n,
              0,
            ),
      )
    scroll()
    window.addEventListener('scroll', scroll)
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  const questions = zh
    ? ['做过哪些 AI 项目？', '如何应用 RAG？', '怎样联系你？']
    : ['AI projects?', 'How have you used RAG?', 'Get in touch?']
  const answers = [
    zh
      ? '我用 ChatDB 将自然语言转换为数据库查询，用 TrailMind 根据对话推荐徒步路线。'
      : 'I built natural language database queries in ChatDB and conversational trail recommendations in TrailMind.',
    t.projects.items[1].highlights[1].text,
    contact.email,
  ]
  return (
    <div
      className="site"
      onPointerMove={(e) => {
        const target = (e.target as Element).closest<HTMLElement>(
          '.primary,.try,.ask',
        )
        if (target) {
          const box = target.getBoundingClientRect()
          target.style.setProperty(
            '--mx',
            (e.clientX - box.left - box.width / 2) * 0.14 + 'px',
          )
          target.style.setProperty(
            '--my',
            (e.clientY - box.top - box.height / 2) * 0.2 + 'px',
          )
        }
        e.currentTarget.style.setProperty('--x', e.clientX + 'px')
        e.currentTarget.style.setProperty('--y', e.clientY + 'px')
      }}
    >
      <Ascent zh={zh} preview={preview} focus={focus} />
      <header id="base">
        <div className="row">
          <small>
            <i /> XIANG FANG&emsp;/&emsp;PORTFOLIO
          </small>
          <button className="lang" onClick={() => language(zh ? 'en' : 'zh')}>
            {zh ? 'EN ↗' : '中文 ↗'}
          </button>
        </div>
        <h1>Xiang Fang</h1>
        <h2>
          Applied AI <span>&amp; Data Analytics</span>
        </h2>
        <p>
          {zh
            ? '方向 · 南加州大学应用数据科学硕士'
            : 'M.S. in Applied Data Science · USC'}
        </p>
        <a
          className="firstMove"
          href={preview === 1 ? '#about' : '#chatdb'}
          onPointerEnter={() => focus(2)}
          onPointerLeave={() => focus(-1)}
          onClick={() => focus(-1)}
        >
          <span className="holdIcon" aria-hidden="true" />
          <span>
            <b>
              {preview === 1
                ? zh
                  ? '关于我'
                  : 'About me'
                : zh
                  ? '试试点击右侧的 ChatDB 岩点'
                  : 'Try the ChatDB hold on the right'}
            </b>
            <small>
              {preview === 1
                ? zh
                  ? '我的 AI 与数据科学背景'
                  : 'My background in applied AI'
                : preview === 2
                  ? zh
                    ? 'ChatDB · 用自然语言查询酒店价格'
                    : 'ChatDB · Query hotel prices in natural language'
                  : zh
                    ? '点岩点直达项目，也可以向下滚动'
                    : 'Jump straight to a project or scroll to explore'}
            </small>
          </span>
          <span aria-hidden="true">→</span>
        </a>
        <nav>
          {labels.map((label, i) => (
            <a
              href={'#' + ids[i]}
              onPointerEnter={() => focus([1, 2, 4, 5, 6][i])}
              onPointerLeave={() => focus(-1)}
              className={preview === [1, 2, 4, 5, 6][i] ? 'match' : ''}
              aria-current={active === i ? 'location' : undefined}
              key={i}
            >
              <small>0{i + 1}</small>
              {label}
            </a>
          ))}
        </nav>
        <div className="row links">
          <a
            className="primary"
            download
            href={import.meta.env.BASE_URL + 'resume-' + lang + '.pdf'}
          >
            <Download size={16} />
            {zh ? '下载简历' : 'Resume'}
          </a>
          <a aria-label="GitHub" href={contact.githubUrl}>
            <Github />
          </a>
          <a aria-label="Email" href={'mailto:' + contact.email}>
            <Mail />
          </a>
        </div>
      </header>
      <main>
        {labels.map((title, i) => (
          <section id={ids[i]} key={i} tabIndex={-1}>
            <h3>
              <small>0{i + 1} /</small>
              {title}
            </h3>
            {i === 0 && (
              <p className="intro">
                {zh
                  ? '我关注大语言模型如何帮助人们找到答案。从用一句话查询旅游数据库，到根据同行者的偏好推荐徒步路线，我把自然语言交互和检索技术用在具体的决策中。'
                  : 'I build AI tools that turn everyday questions into database queries and group conversations into trail recommendations. My work spans retrieval, conversational interfaces and analytics.'}
              </p>
            )}
            {i === 1 &&
              t.projects.items.map((p, j) => (
                <article tabIndex={-1} id={j ? 'trailmind' : 'chatdb'} key={j}>
                  <small>
                    {j
                      ? '02&emsp;/&emsp;RAG · RECOMMENDATION'
                      : '01&emsp;/&emsp;NATURAL LANGUAGE → SQL'}
                  </small>
                  <h4>
                    <button
                      className="projectToggle"
                      onPointerEnter={() => focus(j + 2)}
                      onPointerLeave={() => focus(-1)}
                      aria-haspopup="dialog"
                      aria-controls={'work-' + j}
                      onClick={() => {
                        const modal = document.getElementById(
                          'work-' + j,
                        ) as HTMLDialogElement
                        modal.showModal()
                        modal.scrollTop = 0
                      }}
                    >
                      {j ? 'TrailMind' : 'ChatDB'}
                      <span>
                        {zh ? '查看项目' : 'View project'}
                        <ArrowUpRight size={19} />
                      </span>
                    </button>
                  </h4>
                  <dialog
                    className="projectModal"
                    id={'work-' + j}
                    aria-labelledby={'project-title-' + j}
                    onClick={(e) => {
                      if (e.target === e.currentTarget) e.currentTarget.close()
                    }}
                  >
                    <div className="projectBody">
                      <div className="modalHead">
                        <h4 id={'project-title-' + j}>
                          {j ? 'TrailMind' : 'ChatDB'}
                        </h4>
                        <button
                          aria-label={zh ? '关闭' : 'Close'}
                          onClick={(e) =>
                            e.currentTarget.closest('dialog')?.close()
                          }
                        >
                          <X />
                        </button>
                      </div>
                      <p>
                        {j
                          ? zh
                            ? '把天气、路线指南和群聊偏好整合成出行建议。'
                            : 'Trail suggestions based on weather, guides and group preferences.'
                          : zh
                            ? '用日常语言查询旅行数据，自动生成 SQL 或 NoSQL 查询。'
                            : 'Ask travel questions in plain language and generate SQL or NoSQL queries.'}
                      </p>
                      <Lab trail={!!j} zh={zh} />
                      <div className="tags">
                        {p.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                      <div className="row">
                        <button className="try" onClick={() => open(String(j))}>
                          {zh ? '更多示例' : 'More samples'}{' '}
                          <ArrowUpRight size={16} />
                        </button>
                        {!j && (
                          <a href={contact.githubUrl + '/query-chatDB'}>
                            GitHub ↗
                          </a>
                        )}
                      </div>
                      <details>
                        <summary>
                          {zh ? '项目详情' : 'Case study'}
                          <Plus size={17} />
                        </summary>
                        <div className="fade">
                          <small>{p.period}</small>
                          {p.highlights.map((h) => (
                            <p key={h.label}>
                              <b>{h.label}</b>&emsp;{h.text}
                            </p>
                          ))}
                        </div>
                      </details>
                    </div>
                  </dialog>
                </article>
              ))}
            {i === 2 &&
              t.experience.items.map((e) => (
                <details key={e.company}>
                  <summary>
                    <div>
                      <small>{e.period}</small>
                      <h5>{e.company}</h5>
                      {e.role}
                    </div>
                    <Plus />
                  </summary>
                  <div className="fade">
                    <div className="results">
                      {e.metrics.map((m) => (
                        <div key={m.label}>
                          <strong>{m.value}</strong>
                          {m.label}
                        </div>
                      ))}
                    </div>
                    {e.points.map((point) => (
                      <p key={point}>{point}</p>
                    ))}
                  </div>
                </details>
              ))}
            {i === 3 &&
              t.skills.groups.map((g) => (
                <div key={g.title}>
                  <b>{g.title}</b>
                  <div className="tags">
                    {g.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            {i === 4 &&
              t.education.items.map((e) => (
                <div key={e.school}>
                  <small>{e.period}</small>
                  <h5>{e.school}</h5>
                  <p>{e.degree}</p>
                </div>
              ))}
          </section>
        ))}
        <footer id="summit">
          <h2>{zh ? '保持联系' : 'Get in touch'}</h2>
          <a href={'mailto:' + contact.email}>{contact.email} ↗</a>
          <button aria-label="Beyond work" onClick={() => open('secret')}>
            <Mountain size={18} />
          </button>
        </footer>
      </main>
      <button className="ask" onClick={() => open('ask')}>
        <Sparkles size={16} /> Ask Xiang
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="dialog-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div className="inside">
          <button
            aria-label={zh ? '关闭' : 'Close'}
            className="close"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <h4 id="dialog-title">
            {panel === 'ask'
              ? 'Ask Xiang'
              : panel === 'secret'
                ? 'Beyond work'
                : panel === '0'
                  ? 'ChatDB'
                  : 'TrailMind'}
          </h4>
          {panel === 'ask' ? (
            <>
              <p>
                {zh
                  ? '前端预览 · 预设问答，尚未接入模型'
                  : 'Preview · Preset answers, no live model'}
              </p>
              {questions.map((q, i) => (
                <button className="question" key={q} onClick={() => ask(i)}>
                  {q} ↗
                </button>
              ))}
              <p aria-live="polite">{answers[answer]}</p>
            </>
          ) : panel === 'secret' ? (
            <>
              <Mountain size={72} />
              <p>
                {zh
                  ? '你发现了我的隐藏路线。离开电脑后，我喜欢攀岩，研究下一步该踩哪里。'
                  : 'You found the hidden route. Away from the keyboard, I like climbing and figuring out the next foothold.'}
              </p>
            </>
          ) : (
            <Demo key={panel} trail={panel === '1'} zh={zh} />
          )}
        </div>
      </dialog>
    </div>
  )
}
