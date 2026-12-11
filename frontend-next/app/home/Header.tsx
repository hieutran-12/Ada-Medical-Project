'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ThemeToggle } from '../ThemeToggle';
import { SPECIALTIES, moduleHref } from './data';
import { BellArt, DoctorAvatar, MediLogo, SpecialtyBadge } from './badges';
import { IconChevron, IconMenu, IconSearch } from './icons';

type Panel = 'spec' | 'bell' | 'user' | 'menu' | null;

const NOTICES = [
  { title: '6 chuyên khoa đã sẵn sàng', body: 'Chọn một chuyên khoa để mở phòng đọc.', href: '#chuyen-khoa' },
  { title: 'Mô phỏng giải phẫu', body: 'Thư viện ca mổ thử, có hỗ trợ kính VR.', href: '/mo-phong' },
  { title: 'Hướng dẫn sử dụng', body: 'Ba bước để đọc kết quả phân tích.', href: '#huong-dan' },
];

const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();

export function UtilityBar() {
  return (
    <div className="med-utility">
      <Link href="/" className="med-ada" aria-label="ADA Group — Medical AI Research">
        <Image src="/img/logo.png" alt="ADA Group" width={1264} height={843} priority />
        <span>Medical AI · Research</span>
      </Link>
      <div className="med-status">
        <span className="pulse" />
        <span>6 pipelines online · v1.1</span>
        <ThemeToggle />
      </div>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState<Panel>(null);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  // Khi header đã cuộn khuất hẳn thì ghim nó lên đỉnh màn hình. Ô bọc
  // giữ nguyên chiều cao cũ để phần hero không bị giật lên.
  const [pinned, setPinned] = useState(false);
  const [slotH, setSlotH] = useState<number>();

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    let frame = 0;
    let isPinned = false;
    const check = () => {
      frame = 0;
      const { bottom } = slot.getBoundingClientRect();
      const next = isPinned ? bottom <= 0 : bottom < 0;
      if (next === isPinned) return;
      if (next) setSlotH(slot.offsetHeight);
      isPinned = next;
      setPinned(next);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  // Mục đang xem: lấy theo vị trí cuộn để nút trắng đi theo từng mục
  const [current, setCurrent] = useState('trang-chu');
  useEffect(() => {
    const ids = ['trang-chu', 'gioi-thieu', 'huong-dan', 'lien-he'];
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let active = 'trang-chu';
      if (atEnd && document.getElementById('lien-he')) {
        active = 'lien-he';
      } else {
        for (const id of ids) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= line) active = id;
        }
      }
      setCurrent(active);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const cur = (id: string) => (current === id ? 'is-current' : undefined);
  const toggle = (p: Panel) => setOpen((c) => (c === p ? null : p));
  const close = () => setOpen(null);

  return (
    <div className="med-header-slot" ref={slotRef} style={pinned ? { height: slotH } : undefined}>
    <header className={`med-header${pinned ? ' is-pinned' : ''}`} ref={ref}>
      <Link href="/" className="med-brand">
        <MediLogo />
        <span>
          <strong>MediAI</strong>
          <small>Smart Health. Better Care.</small>
        </span>
      </Link>

      <button type="button" className="med-burger" aria-label="Mở menu" aria-expanded={open === 'menu'} onClick={() => toggle('menu')}>
        <IconMenu />
      </button>

      <nav className={`med-nav${open === 'menu' || open === 'spec' ? ' is-open' : ''}`} aria-label="Điều hướng chính">
        <a href="#trang-chu" className={cur('trang-chu')} onClick={close}>Trang chủ</a>
        <div className="med-drop">
          <button type="button" aria-expanded={open === 'spec'} onClick={() => toggle('spec')}>
            Chuyên khoa <IconChevron />
          </button>
          {open === 'spec' && (
            <ul className="med-pop med-pop-spec">
              {SPECIALTIES.map((s) => (
                <li key={s.id}>
                  <a href={moduleHref(s.id)}>
                    <SpecialtyBadge id={s.id} size={34} />
                    {s.name}
                  </a>
                </li>
              ))}
              <li><Link href="/mo-phong" className="med-pop-more">Mô phỏng giải phẫu</Link></li>
            </ul>
          )}
        </div>
        <a href="#gioi-thieu" className={cur('gioi-thieu')} onClick={close}>Giới thiệu</a>
        <a href="#huong-dan" className={cur('huong-dan')} onClick={close}>Hướng dẫn</a>
        <a href="#lien-he" className={cur('lien-he')} onClick={close}>Liên hệ</a>
      </nav>

      <div className="med-account">
        <div className="med-drop">
          <button
            type="button"
            className="med-bell"
            aria-label="Thông báo"
            aria-expanded={open === 'bell'}
            onClick={() => { toggle('bell'); setSeen(true); }}
          >
            <BellArt />
            {!seen && <span className="med-badge">{NOTICES.length}</span>}
          </button>
          {open === 'bell' && (
            <ul className="med-pop med-pop-right">
              {NOTICES.map((n) => (
                <li key={n.title}>
                  <a href={n.href} onClick={close} className="med-notice">
                    <b>{n.title}</b><span>{n.body}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="med-drop">
          <button type="button" className="med-user" aria-expanded={open === 'user'} onClick={() => toggle('user')}>
            <DoctorAvatar />
            <span className="med-user-name">BS. Nguyễn Văn An</span>
            <IconChevron />
          </button>
          {open === 'user' && (
            <ul className="med-pop med-pop-right">
              <li className="med-pop-note">Tài khoản minh họa, chưa có đăng nhập.</li>
              <li><a href="/legacy.html">Mở phòng đọc</a></li>
            </ul>
          )}
        </div>
      </div>
    </header>
    </div>
  );
}

export function SpecialtySearch() {
  const [q, setQ] = useState('');
  const needle = fold(q);
  const hits = needle
    ? SPECIALTIES.filter((s) => fold(`${s.name} ${s.task} ${s.keywords}`).includes(needle))
    : [];

  return (
    <form
      className="med-search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (hits[0]) window.location.href = moduleHref(hits[0].id);
      }}
    >
      <IconSearch />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Tìm kiếm chuyên khoa, mô-đun phân tích..."
        aria-label="Tìm chuyên khoa"
      />
      {needle && (
        <ul className="med-pop med-search-results">
          {hits.length === 0 && <li className="med-pop-note">Không có chuyên khoa phù hợp.</li>}
          {hits.map((s) => (
            <li key={s.id}>
              <a href={moduleHref(s.id)}>
                <SpecialtyBadge id={s.id} size={34} />
                {s.name}
                <small>{s.task}</small>
              </a>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
