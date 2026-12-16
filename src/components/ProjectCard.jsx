import { ArrowUpRightIcon, ChevronDownIcon } from './Icons';

export default function ProjectCard({ project, expanded, onToggleExpand }) {
  const visibleStack = expanded ? project.stack : project.stack.slice(0, 4);
  const extraCount = expanded ? 0 : Math.max(0, project.stack.length - 4);

  return (
    <article
      className={`project-card${project.featured ? ' project-card--featured' : ''}${expanded ? ' is-expanded' : ''}`}
    >
      <div className="project-top">
        <div className="project-title-col">
          {project.featured && <span className="featured-pill">Featured project</span>}
          <h3 className="project-title">{project.title}</h3>
        </div>
        <div className="project-badges">
          {project.teamTag && <span className="badge-team">{project.teamTag}</span>}
          {project.categories.map((cat) => (
            <span key={cat} className="badge-cat">{cat}</span>
          ))}
        </div>
      </div>

      <p className="project-summary">{project.summary}</p>

      <ul className="stack-tags" aria-label="Tech stack">
        {visibleStack.map((item) => (
          <li key={item}>{item}</li>
        ))}
        {extraCount > 0 && <li className="tag-more">+{extraCount} more</li>}
      </ul>

      <div className={`project-collapse${expanded ? ' is-open' : ''}`} aria-hidden={!expanded}>
        <div className="project-collapse-inner">
          <ul className="project-bullets">
            {project.bullets.map((bullet, i) => (
              <li key={i}>{bullet}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="project-footer">
        <button
          type="button"
          className="expand-btn"
          aria-expanded={expanded}
          onClick={() => onToggleExpand(project.id)}
        >
          <span>{expanded ? 'Hide details' : 'View details'}</span>
          <span className={`expand-chevron${expanded ? ' is-rotated' : ''}`}>
            <ChevronDownIcon size={15} />
          </span>
        </button>

        {project.repo && (
          <a
            className="repo-link"
            href={project.repo}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>GitHub repo</span>
            <ArrowUpRightIcon size={15} />
          </a>
        )}
      </div>
    </article>
  );
}
