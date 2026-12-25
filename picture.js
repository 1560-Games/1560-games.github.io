/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  picture.js: makes a picture of what is on the screen. Only the test mode uses it, see test-mode.js.

  A page may not take a screenshot. But a browser can draw an SVG picture, and an SVG may hold a
  piece of HTML. So we copy the page, put its styles and pictures inside the copy, and draw that.
*/
{
  // A file as text that can stand inside the page itself: "data:image/svg+xml;base64,..."
  const inside = async address => {
    const file = await (await fetch(address)).blob();
    return new Promise((done, failed) => {
      const reader = new FileReader();
      reader.onload = () => done(reader.result);
      reader.onerror = failed;
      reader.readAsDataURL(file);
    });
  };

  // All styles of the page in one text. We take the files as they were written: the browser's own list
  // of rules (cssRules) loses a part of "border: 0 solid var(--line)" and the like.
  const styles = async () => {
    const isUsed = rule => [...document.fonts].some(font =>
      font.status === 'loaded' && rule.includes(font.family.replace(/"/g, '')));
    const texts = await Promise.all([...document.styleSheets].filter(sheet => !sheet.disabled).map(async sheet => {
      let text = sheet.href ? await (await fetch(sheet.href)).text() : sheet.ownerNode.textContent;
      text = text.replace(/\/\*[^]*?\*\//g, '').replace(/@font-face\s*{[^}]*}/g, rule => isUsed(rule) ? rule : '');
      for (const [whole, file] of text.matchAll(/url\(["']?(?!["']?(?:data:|#))([^"')]+)["']?\)/g)) {
        text = text.replace(whole, `url("${await inside(new URL(file, sheet.href ?? location.href))}")`);
      }
      return text;
    }));
    // In the copy ":root" would mean the SVG around it, so there it is a class.
    // An animation would start again in the copy, this shows how it ends.
    return texts.join('\n').replaceAll(':root', '.picture-root') + `
      *, *::before, *::after { animation-delay: -1000s !important; animation-play-state: paused !important; transition: none !important; }
      ::-webkit-scrollbar { display: none; }`;
  };

  // Things that the copy of an element does not have by itself
  const complete = async (real, copy) => {
    if (real instanceof HTMLCanvasElement) {
      const image = document.createElement('img');
      for (const { name, value } of copy.attributes) if (name !== 'width' && name !== 'height') image.setAttribute(name, value);
      const { width, height } = getComputedStyle(real);
      image.style.width = width;
      image.style.height = height;
      image.src = real.toDataURL();
      copy.replaceWith(image);
    } else if (real instanceof HTMLImageElement) {
      if (real.currentSrc) copy.src = await inside(real.currentSrc);
    } else if (real instanceof HTMLInputElement) {
      copy.toggleAttribute('checked', real.checked);
      if (real.type !== 'file') copy.setAttribute('value', real.value);
    } else if (real instanceof HTMLTextAreaElement) {
      copy.textContent = real.value;
    } else if (real instanceof HTMLOptionElement) {
      copy.toggleAttribute('selected', real.selected);
    }
    // A picture cannot scroll, so what is inside moves instead
    if ((real.scrollTop || real.scrollLeft) && real !== document.documentElement && real !== document.body) {
      [...real.children].forEach((child, i) => {
        if (getComputedStyle(child).position !== 'sticky') copy.children[i].style.translate = `${-real.scrollLeft}px ${-real.scrollTop}px`;
      });
    }
    if (real instanceof HTMLDialogElement && real.open && real.matches(':modal')) {
      copy.style.cssText += `; position: fixed; inset: 0; z-index: 2147483647; box-sizing: border-box;
        width: ${real.offsetWidth}px; height: ${real.offsetHeight}px; max-width: none; max-height: none;`;
      const shade = document.createElement('div');
      shade.style.cssText = `position: fixed; inset: 0; z-index: 2147483647; background: ${getComputedStyle(real, '::backdrop').backgroundColor}`;
      copy.before(shade);
    }
  };

  // Gives a canvas with the picture, or an error when the browser cannot do it
  window.pictureOfPage = async function (leaveOut) {
    const root = document.documentElement, page = root.cloneNode(true);
    const real = [root, ...root.querySelectorAll('*')], copies = [page, ...page.querySelectorAll('*')];
    await Promise.all(real.map((element, i) => complete(element, copies[i])));
    copies[real.indexOf(leaveOut)]?.remove();
    page.querySelectorAll('script, link, style, meta, title').forEach(element => element.remove());

    const width = innerWidth, height = innerHeight, look = getComputedStyle(root);
    const see = color => color !== 'rgba(0, 0, 0, 0)' && color;
    const ground = see(look.backgroundColor) || see(getComputedStyle(document.body).backgroundColor) || '#fff';
    const scheme = look.colorScheme.includes('light') && look.colorScheme.includes('dark')
      ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : look.colorScheme;
    page.classList.add('picture-root');
    page.style.cssText += `; color-scheme: ${scheme}; display: block; position: relative; top: ${-scrollY}px; width: ${root.clientWidth}px; height: ${height}px;`;
    const style = document.createElement('style');
    style.textContent = await styles();
    page.querySelector('head').append(style);

    const text = new XMLSerializer().serializeToString(page).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" style="font-size: ${look.fontSize}">
        <foreignObject width="100%" height="100%">${text}</foreignObject></svg>`);
    await image.decode();

    const scale = Math.min(2, devicePixelRatio);
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(width * scale), height: Math.round(height * scale) });
    const pen = canvas.getContext('2d');
    pen.fillStyle = ground;
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  };
}
