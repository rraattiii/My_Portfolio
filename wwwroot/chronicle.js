// The links still open the full screenshots without JavaScript.
const root = document.querySelector('.wc');
const viewer = root.querySelector('dialog');
const plates = [...root.querySelectorAll('.plates a')];
const preview = root.querySelector('.framed');
const picture = preview.querySelector('img');
let current = 0;

function select(index) {
    current = (index + plates.length) % plates.length;
    const plate = plates[current];
    const title = plate.querySelector('h3').textContent;
    const alt = plate.querySelector('img').alt;
    if (viewer.open) {
        const full = viewer.querySelector('img');
        full.alt = alt;
        full.src = plate.href;
        viewer.querySelector('.full').href = plate.href;
        viewer.querySelector('span').textContent = `${current + 1} / ${plates.length} · ${title} — ${alt}`;
    } else {
        preview.dataset.index = current;
        preview.href = plate.href;
        preview.setAttribute('aria-label', 'Enlarge ' + title);
        picture.removeAttribute('srcset');
        picture.src = plate.href;
        picture.alt = alt;
        root.querySelector('.exhibit strong').textContent = title;
    }
}

for (const link of [preview, ...plates]) {
    link.addEventListener('click', event => {
        if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        viewer.showModal();
        select(Number(link.dataset.index));
    });
}
viewer.querySelector('.close').onclick = () => viewer.close();
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
viewer.onclose = () => { current = Number(preview.dataset.index); };
for (const button of root.querySelectorAll('[data-step]')) {
    button.onclick = () => select(current + Number(button.dataset.step));
}
for (const group of [viewer, root.querySelector('.exhibit')]) {
    group.onkeydown = event => {
        if (event.key === 'ArrowLeft') select(current - 1);
        if (event.key === 'ArrowRight') select(current + 1);
    };
}
root.classList.add('interactive');

const movie = root.querySelector('video');
root.querySelector('.watch').addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    movie.scrollIntoView({block: 'center'});
    movie.focus({preventScroll:true});
    movie.play().catch(() => { movie.focus(); });
});
for (const button of root.querySelectorAll('[data-copy]')) {
    button.hidden = false;
    button.onclick = async () => {
        const source = document.getElementById(button.dataset.copy);
        const status = button.parentElement.querySelector('[role=status]');
        try {
            await navigator.clipboard.writeText(source.textContent);
            status.textContent = 'Copied';
        } catch {
            const selection = getSelection();
            selection.selectAllChildren(source);
            status.textContent = 'Text selected. Use Copy on your device.';
        }
    };
}
