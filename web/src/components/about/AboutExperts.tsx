import { experts, widerTeam } from "@/content/about";

const pad = (n: number) => String(n).padStart(2, "0");

const Plus = () => (
  <span aria-hidden="true" className="about-x-plus">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M8 3v10M3 8h10" />
    </svg>
  </span>
);

/**
 * Key experts and the wider team, as a ruled register: each group's title
 * holds at the top of the window while its people pass beside it. A name
 * opens to its bio (a native disclosure, so keyboard and touch work as
 * they should). Dense on purpose, after the open rows of the leadership.
 */
export function AboutExperts() {
  return (
    <section id="experts" aria-labelledby="experts-title" className="about-xp">
      <div className="wrap">
        <div className="about-sect-head">
          <p className="about-label" aria-hidden="true">
            02
          </p>
          <h2 id="experts-title" className="about-sect-title display">
            {experts.title}
          </h2>
        </div>

        <div className="about-xp-groups">
          {experts.groups.map((g, gi) => (
            <div key={g.title} className="about-xg">
              <div className="about-xg-head">
                <span className="about-xg-n" aria-hidden="true">
                  {pad(gi + 1)}
                </span>
                <h3 className="about-xg-title">{g.title}</h3>
              </div>
              <ul className="about-xg-list">
                {g.people.map((p) => (
                  <li key={p.name}>
                    <details className="about-x">
                      <summary className="about-x-sum">
                        <span className="about-x-name">{p.name}</span>
                        <span className="about-x-role">{p.role}</span>
                        <Plus />
                      </summary>
                      <p className="about-x-bio">{p.bio}</p>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="about-xg">
            <div className="about-xg-head">
              <span className="about-xg-n" aria-hidden="true">
                {pad(experts.groups.length + 1)}
              </span>
              <h3 className="about-xg-title">{widerTeam.title}</h3>
            </div>
            <ul className="about-xg-list about-xg-wide">
              {widerTeam.people.map((p) => (
                <li key={p.name} className="about-x-plain">
                  <span className="about-x-name">{p.name}</span>
                  <span className="about-x-role">{p.role}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
