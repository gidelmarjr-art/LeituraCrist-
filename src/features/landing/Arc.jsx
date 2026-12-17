import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Arrow from "../../components/Arrow";
import { libraryPath } from "../../config/site";
import { favoritesOf } from "../site/collection";
import Face, { useSpine } from "../site/Face";
import { clamp, isStill, smooth, useFrame } from "../site/motion";
import { RevealTitle } from "../site/Reveal";

const MAX = 10; // favoritos mostrados no arco
const MIN = 9; // com menos livros que isso, a lista se repete para preencher os lados
const THICK = 0.27; // espessura do livro em relação à largura
const EYE = 1500; // a mesma distância do perspective no CSS
const coverWidth = (box) => Math.min(box.width * 0.4, box.height * 0.5);

const wrap = (n, size) => ((n % size) + size) % size;

function pickFavorites(books) {
  const chosen = favoritesOf(books);
  return [...chosen, ...books.filter((book) => !chosen.includes(book))].slice(
    0,
    MAX,
  );
}

// Favoritos em arco: arrastar, setas ou clique passam os livros, e o do centro
// gira da lombada para a capa. A rolagem da página fica livre.
export default function Arc({ books }) {
  const section = useRef(null);
  const stage = useRef(null);
  const items = useRef([]);
  const dot = useRef(null);
  const trigger = useRef(null);
  const position = useRef(0);
  const target = useRef(0); // cresce sem limite: depois do último volta o primeiro
  const drag = useRef(null);
  const dragged = useRef(false);
  const scrolledAt = useRef(0);
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState(null);

  const list = useMemo(() => pickFavorites(books), [books]);
  const count = list.length;
  // A lista se repete inteira até preencher os dois lados do arco.
  const ring = Array.from(
    { length: count * Math.ceil(MIN / count) },
    (_, i) => list[i % count],
  );
  const current = list[index % count];

  useFrame(section, (dt) => {
    position.current +=
      (target.current - position.current) *
      (isStill() ? 1 : 1 - Math.exp(-dt * (drag.current ? 18 : 8)));
    const at = position.current;
    const nearest = wrap(Math.round(at), count);
    if (nearest !== index) setIndex(nearest);
    if (opened && Math.abs(window.scrollY - scrolledAt.current) > 60)
      setOpened(null);
    // Entre o último e o primeiro, o ponto volta pela régua.
    const place = wrap(at, count);
    const along =
      place <= count - 1 ? place / Math.max(1, count - 1) : count - place;
    dot.current.style.left = `${clamp(along) * 100}%`;

    const cover = coverWidth({
      width: stage.current.offsetWidth,
      height: stage.current.offsetHeight,
    });
    const thick = cover * THICK;
    stage.current.style.setProperty("--w", `${cover}px`);
    const half = ring.length / 2;
    items.current.forEach((element, i) => {
      if (!element) return;
      const d = wrap(i - at + half, ring.length) - half;
      const far = Math.abs(d);
      const near = Math.min(1, far);
      const x =
        Math.sign(d) *
        (near * (cover / 2 + thick * 0.95) +
          Math.max(0, far - 1) * thick * 1.75);
      const z = -(far ** 1.25) * thick * 1.9;
      // De lado, a lombada se volta para quem olha.
      const turn =
        smooth(near) * 90 -
        near * 0.8 * Math.atan2(x, EYE - z) * (180 / Math.PI);
      element.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`;
      element.style.zIndex = 100 - Math.round(far * 2);
      element.style.visibility = far > half - 0.6 ? "hidden" : "visible";
      element.style.setProperty("--shade", (near * 0.5).toFixed(2));
    });
  });

  const go = (by) => {
    target.current = Math.round(target.current) + by;
  };
  function open() {
    scrolledAt.current = window.scrollY;
    setOpened(current);
  }
  function pick(i) {
    if (dragged.current) return;
    const half = ring.length / 2;
    const by = Math.round(
      wrap(i - Math.round(target.current) + half, ring.length) - half,
    );
    if (by) go(by);
    else open();
  }

  // Na horizontal os livros acompanham o dedo; na vertical a página rola.
  function onDown(event) {
    if (event.button) return;
    dragged.current = false;
    drag.current = {
      x: event.clientX,
      from: target.current,
      last: event.clientX,
      time: event.timeStamp,
      speed: 0,
    };
  }
  function onMove(event) {
    const move = drag.current;
    if (!move) return;
    const book =
      coverWidth({
        width: stage.current.offsetWidth,
        height: stage.current.offsetHeight,
      }) * 0.6;
    if (!dragged.current) {
      if (Math.abs(event.clientX - move.x) < 6) return;
      dragged.current = true;
      stage.current.setPointerCapture(event.pointerId);
    }
    target.current = move.from - (event.clientX - move.x) / book;
    const time = Math.max(1, event.timeStamp - move.time);
    move.speed =
      move.speed * 0.6 - ((event.clientX - move.last) / book / time) * 0.4;
    move.last = event.clientX;
    move.time = event.timeStamp;
  }
  function onUp(event) {
    const move = drag.current;
    if (!move) return;
    drag.current = null;
    if (!dragged.current) return;
    const speed = event.timeStamp - move.time < 80 ? move.speed : 0;
    target.current = Math.round(target.current + clamp(speed * 260, -4, 4));
    // Só depois do clique que encerra o arraste, para ele não abrir um livro.
    setTimeout(() => {
      dragged.current = false;
    });
  }
  function onKey(event) {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  }

  return (
    <section className="arc" id="favoritos" ref={section}>
      <div
        className="arc-screen"
        inert={opened ? "" : undefined}
        onKeyDown={onKey}
      >
        <p className="giant giant-left" aria-hidden="true">
          Veja
        </p>
        <p className="giant giant-right" aria-hidden="true">
          e leia
        </p>
        <RevealTitle text="Favoritos da casa" />
        <div
          className="arc-stage"
          ref={stage}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <div className="arc-shadow" />
          {ring.map((book, i) => (
            <Box
              key={i}
              book={book}
              innerRef={(el) => {
                items.current[i] = el;
              }}
              onPick={() => pick(i)}
            />
          ))}
        </div>
        <div className="arc-caption">
          <button
            type="button"
            className="bare"
            onClick={() => go(-1)}
            aria-label="Livro anterior"
          >
            <Arrow />
          </button>
          <div aria-live="polite">
            <p className="line arc-title">
              <span key={current.id}>{current.title}</span>
            </p>
            <p className="line">
              <span key={current.id} style={{ "--d": "60ms" }}>
                {current.author}
              </span>
            </p>
            <button type="button" className="cta" ref={trigger} onClick={open}>
              Abrir o livro
            </button>
          </div>
          <button
            type="button"
            className="bare"
            onClick={() => go(1)}
            aria-label="Próximo livro"
          >
            <Arrow />
          </button>
        </div>
        <div className="ruler" aria-hidden="true">
          {list.map((book, i) => (
            <i
              key={book.id}
              style={{ left: `${(i / Math.max(1, count - 1)) * 100}%` }}
            />
          ))}
          <b ref={dot} />
        </div>
      </div>
      {opened && (
        <OpenedSheet
          book={opened}
          from={stage}
          onClose={() => setOpened(null)}
          trigger={trigger}
        />
      )}
    </section>
  );
}

function Box({ book, innerRef, onPick }) {
  const spine = useSpine(book);
  return (
    <div
      className="box"
      ref={innerRef}
      style={spine}
      onClick={onPick}
      aria-hidden="true"
    >
      <span className="box-front">
        <Face book={book} />
      </span>
      <span className="box-spine">
        <b>{book.title}</b>
        <small>{book.author.split(" ").at(-1)}</small>
      </span>
      <span className="box-edge" />
      <span className="box-back" />
    </div>
  );
}

// A folha branca cresce a partir do livro e a capa se revela como papel queimando ao contrário.
function OpenedSheet({ book, from, onClose, trigger }) {
  const sheet = useRef(null);
  const button = useRef(null);
  const face = useRef(null);
  const [leaving, setLeaving] = useState(false);
  const start = useRef(null);

  if (!start.current) {
    const box = from.current.getBoundingClientRect();
    const cover = coverWidth(box);
    const middle = ((box.top + box.height / 2) / window.innerHeight) * 100;
    start.current = {
      "--x": `calc(50% - ${cover / 2}px)`,
      "--top": `calc(${middle}% - ${cover * 0.75}px)`,
      "--bottom": `calc(${100 - middle}% - ${cover * 0.75}px)`,
    };
  }

  useEffect(() => {
    button.current.focus({ preventScroll: true });
    if (isStill()) return;
    let frame = 0;
    const began = performance.now();
    const burn = (now) => {
      const t = clamp((now - began - 480) / 1000);
      if (t >= 1) {
        face.current.style.clipPath = "";
        return;
      }
      const radius = (1 - (1 - t) ** 2.2) * 112;
      const points = Array.from({ length: 120 }, (_, i) => {
        const a = (i / 120) * Math.PI * 2;
        const rough =
          1 +
          0.13 * Math.sin(a * 5 + 1) +
          0.07 * Math.sin(a * 11 + t * 5) +
          0.04 * Math.sin(a * 23) +
          0.025 * Math.sin(a * 47);
        return `${(50 + Math.cos(a) * radius * rough * 0.95).toFixed(1)}% ${(52 + Math.sin(a) * radius * rough * 0.8).toFixed(1)}%`;
      });
      face.current.style.clipPath = `polygon(${points})`;
      frame = requestAnimationFrame(burn);
    };
    face.current.style.clipPath = "circle(0)";
    frame = requestAnimationFrame(burn);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Ao sair, devolve o foco ao botão que abriu a folha.
  useEffect(
    () => () => trigger.current?.focus({ preventScroll: true }),
    [trigger],
  );

  const leave = () => (isStill() ? onClose() : setLeaving(true));
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && leave();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div
      className={`sheet ${leaving ? "leaving" : ""}`}
      ref={sheet}
      style={start.current}
      role="dialog"
      aria-label={book.title}
      onAnimationEnd={(event) =>
        leaving && event.target === sheet.current && onClose()
      }
    >
      <div className="sheet-in wrap">
        <div className="sheet-text">
          <p className="line">
            <span style={{ "--d": "520ms" }}>{book.themeName}</span>
          </p>
          <h3 className="line">
            <span style={{ "--d": "580ms" }}>{book.title}</span>
          </h3>
          <p className="line">
            <span style={{ "--d": "660ms" }}>de {book.author}</span>
          </p>
          {book.synopsis && (
            <p className="sheet-synopsis" style={{ "--d": "760ms" }}>
              {book.synopsis}
            </p>
          )}
          <div className="actions sheet-actions" style={{ "--d": "860ms" }}>
            <Link className="cta" to={`${libraryPath}/${book.id}`}>
              Ver a página do livro
              <Arrow />
            </Link>
            <button
              type="button"
              className="cta cta-quiet"
              ref={button}
              onClick={leave}
            >
              Fechar
            </button>
          </div>
        </div>
        <div className="sheet-cover" ref={face}>
          <Face book={book} />
        </div>
      </div>
    </div>
  );
}
