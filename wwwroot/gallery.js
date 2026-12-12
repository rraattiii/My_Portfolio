const thumbs = [...document.querySelectorAll('.thumbs a')];
const preview = document.querySelector('.preview');
const dialog = document.querySelector('dialog');
const viewerImage = dialog.querySelector('img');
const caption = document.querySelector('.caption');
let current = 0;

function select(index) {
    thumbs[current].removeAttribute('aria-current');
    current = (index + thumbs.length) % thumbs.length;
    const slide = thumbs[current];
    slide.setAttribute('aria-current', 'true');
    const {src, alt} = slide.querySelector('img');
    preview.href = src;
    for (const image of [preview.querySelector('img'), viewerImage]) {
        image.src = src;
        image.alt = alt;
    }
    caption.textContent = alt;
    dialog.querySelector('span').textContent = `${current + 1} / ${thumbs.length} · ${alt}`;
}

thumbs.forEach((link, index) => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    select(index);
}));
preview.addEventListener('click', event => {
    if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    select(current);
    dialog.showModal();
});
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
dialog.querySelector('.previous').onclick = () => select(current - 1);
dialog.querySelector('.next').onclick = () => select(current + 1);
dialog.onkeydown = event => {
    if (event.key === 'ArrowLeft') select(current - 1);
    if (event.key === 'ArrowRight') select(current + 1);
};
