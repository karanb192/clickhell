const popups = ['consent', 'newsletter', 'alerts', 'video', 'install', 'chat']

const story = `
  <p>My grandmother never owned an egg timer. She owned a kitchen radio, a very long extension cord and exactly one record by a man called Tony.</p>
  <p>Most Sundays, she’d put the water on, turn the dial and wait for the weather forecast. If the presenter sounded cheerful, we had toast too.</p>
  <p>Years later I went back to that kitchen. The radio had gone. The saucepan had become a flowerpot. Tony was still touring.</p>
  <p>Which brings me to the question you probably came to ask several paragraphs ago.</p>
  <section class="times" tabindex="-1" aria-label="Pip’s recipe">
    <h3>Pip’s egg timer</h3>
    <p>Boiling time by yolk</p>
    <dl><dt>Runny</dt><dd>5 min</dd><dt>Jammy</dt><dd>7 min</dd><dt>Firm</dt><dd>11 min</dd></dl>
  </section>`

export function recipe(index, stage) {
  const kind = popups[index]
  const question = `<h2 tabindex="-1">${stage.title}</h2><p>${stage.note}</p><div class="choices"></div>`
  const blog = `<div class="blog" ${kind ? 'inert' : ''}>
      <div class="byline">Yolk Daily <small>Breakfast / Pip</small></div>
      <h3>My perfect boiled egg</h3>
      ${kind ? '' : '<button class="text jump">Jump to recipe ↓</button>'}
      <div class="eggPlate" aria-hidden="true"><i></i><i></i></div>
      ${story}
    </div>`
  if (!kind) return `<div class="recipe final">${blog}<div class="answer">${question}</div></div>`
  return `<div class="recipe blocked">${blog}
    <div class="veil ${kind}">
      <div class="interruption">
        <div class="label">${['Your privacy','Free newsletter','Yolk Daily','Autoplay · Muted','Yolk Daily for mobile','Live support'][index]}</div>
        ${kind === 'video' ? '<div class="advert" aria-hidden="true"><i></i></div>' : ''}
        ${question}
      </div>
    </div>
  </div>`
}
