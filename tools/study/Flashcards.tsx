'use client';

import { Download, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { TextArea, TextField } from '@/components/tools/fields';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { useStored } from '@/components/tools/useStored';
import { friendlyMessage } from '@/lib/processing/errors';
import { saveFile } from '@/lib/processing/files';
import { RATINGS, decksSchema, dueCards, exportDecks, importDecks, mergeDecks, nextGap, parseCards, review, type Deck, type Rating } from '@/lib/processing/flashcards';

const NONE: Deck[] = [];
const parse = (data: unknown) => decksSchema.parse(data);
const countCards = (count: number) => `${count} ${count === 1 ? 'card' : 'cards'}`;

export default function Flashcards() {
  const [decks, setDecks] = useStored<Deck[]>('flashcards', NONE, parse);
  const [openId, setOpenId] = useState<string>();
  const [studying, setStudying] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 15_000);
    return () => clearInterval(timer);
  }, []);
  if (!decks) return <p role="status">Loading your cards…</p>;

  const deck = decks.find(({ id }) => id === openId);
  const update = (id: string, change: (deck: Deck) => Deck) => setDecks((all) => all.map((other) => (other.id === id ? change(other) : other)));
  function create(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const id = crypto.randomUUID();
    setDecks((all) => [...all, { id, name: name.trim().slice(0, 100), cards: [] }]);
    setName('');
    setOpenId(id);
  }
  async function load([file]: File[]) {
    try {
      const added = importDecks(await file!.text());
      setDecks((all) => mergeDecks(all, added));
      setMessage(`Added ${added.length === 1 ? '1 deck' : `${added.length} decks`}.`);
    } catch (error) {
      setMessage(friendlyMessage(error));
    }
  }

  function rate(deckId: string, cardId: string, rating: Rating, at: number) {
    setNow(at);
    update(deckId, (d) => ({ ...d, cards: d.cards.map((card) => (card.id === cardId ? review(card, rating, at) : card)) }));
  }

  if (deck && studying) return <Study deck={deck} now={now} onRate={(...rated) => rate(deck.id, ...rated)} onExit={() => setStudying(false)} />;
  if (deck) return <Edit key={deck.id} deck={deck} due={dueCards(deck, now).length} onChange={(change) => update(deck.id, change)} onStudy={() => { setNow(Date.now()); setStudying(true); }} onBack={() => setOpenId(undefined)} onDelete={() => { setDecks((all) => all.filter(({ id }) => id !== deck.id)); setOpenId(undefined); }} />;
  return (
    <>
      <form className="inline-form" onSubmit={create}>
        <TextField label="New deck" value={name} onChange={setName} placeholder="Organic chemistry" maxLength={100} />
        <button className="button" disabled={!name.trim()}><Plus size={20} aria-hidden="true" />Create</button>
      </form>
      {decks.length === 0 ? <p className="notice">You have no decks yet. Name one above to begin, or import a backup below.</p> : (
        <ul className="result-files">
          {decks.map((item) => <li key={item.id}><button type="button" className="text-button" onClick={() => setOpenId(item.id)}>{item.name}</button><span className="muted">{countCards(item.cards.length)}, {dueCards(item, now).length} to review</span></li>)}
        </ul>
      )}
      <FileDropzone kind={{ accept: '.json,application/json', label: 'flashcard backup' }} maxMb={20} compact onFiles={load} />
      <p role="status">{message}</p>
      {decks.length > 0 && <div><button type="button" className="button quiet" onClick={() => saveFile({ name: 'flashcards.json', blob: new Blob([exportDecks(decks)], { type: 'application/json' }) })}><Download size={20} aria-hidden="true" />Save a backup</button></div>}
      <p className="hint">Cards are kept in this browser only. Save a backup before you clear your browsing data or change phones.</p>
    </>
  );
}

function Edit({ deck, due, onChange, onStudy, onBack, onDelete }: { deck: Deck; due: number; onChange: (change: (deck: Deck) => Deck) => void; onStudy: () => void; onBack: () => void; onDelete: () => void }) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [many, setMany] = useState('');
  const [confirming, setConfirming] = useState(false);
  const pasted = parseCards(many);
  const add = (cards: { front: string; back: string }[]) =>
    onChange((d) => ({ ...d, cards: [...d.cards, ...cards.map((card) => ({ front: card.front.slice(0, 2000), back: card.back.slice(0, 2000), id: crypto.randomUUID(), due: 0, interval: 0, ease: 2.5 }))].slice(0, 5000) }));
  return (
    <>
      <div className="section-head" style={{ margin: 0 }}><h2>{deck.name}</h2><p>{countCards(deck.cards.length)}, {due} to review</p></div>
      <div className="button-row">
        <button type="button" className="button" onClick={onStudy} disabled={!due}>{due ? `Review ${countCards(due)}` : deck.cards.length ? 'Nothing to review yet' : 'Add a card to begin'}</button>
        <button type="button" className="button quiet" onClick={onBack}>All decks</button>
        {confirming ? <><button type="button" className="button danger" onClick={onDelete}>Yes, delete {countCards(deck.cards.length)}</button><button type="button" className="button quiet" onClick={() => setConfirming(false)}>Keep it</button></> : <button type="button" className="button quiet" onClick={() => setConfirming(true)}><Trash2 size={20} aria-hidden="true" />Delete deck</button>}
      </div>
      <form className="panel" onSubmit={(event) => { event.preventDefault(); add([{ front: front.trim(), back: back.trim() }]); setFront(''); setBack(''); }}>
        <div className="columns"><TextField label="Front" value={front} onChange={setFront} maxLength={2000} placeholder="Question" /><TextField label="Back" value={back} onChange={setBack} maxLength={2000} placeholder="Answer" /></div>
        <div><button className="button quiet" disabled={!front.trim() || !back.trim()}><Plus size={20} aria-hidden="true" />Add card</button></div>
      </form>
      <details><summary>Add many cards at once</summary>
        <div className="stack" style={{ justifyItems: 'stretch', paddingBottom: '1rem' }}>
          <TextArea label="One card on each line, with a dash between the two sides" value={many} onChange={setMany} rows={5} placeholder={'H2O - water\nNaCl - salt'} />
          <div><button type="button" className="button quiet" disabled={!pasted.length} onClick={() => { add(pasted); setMany(''); }}>Add {countCards(pasted.length)}</button></div>
        </div>
      </details>
      <ul className="result-files">{deck.cards.map((card) => <li key={card.id}><span><strong>{card.front}</strong><br /><span className="muted">{card.back}</span></span><button type="button" className="icon-button" aria-label={`Delete card ${card.front}`} onClick={() => onChange((d) => ({ ...d, cards: d.cards.filter(({ id }) => id !== card.id) }))}><Trash2 size={20} /></button></li>)}</ul>
    </>
  );
}

function Study({ deck, now, onRate, onExit }: { deck: Deck; now: number; onRate: (id: string, rating: Rating, at: number) => void; onExit: () => void }) {
  const [shown, setShown] = useState<string>();
  const queue = dueCards(deck, now);
  const card = queue[0];
  if (!card)
    return <div className="notice"><h2>That’s all for now</h2><p role="status">Come back later and the cards that need work will be waiting.</p><button type="button" className="button" onClick={onExit}>Back to {deck.name}</button></div>;
  const open = shown === card.id;
  return (
    <>
      <p className="muted" role="status">{countCards(queue.length)} left</p>
      <div className="flashcard"><p>{card.front}</p>{open && <p className="flashcard-back" role="status">{card.back}</p>}</div>
      {open ? (
        <div role="group" aria-label="How well did you know it?" className="ratings">
          {(Object.entries(RATINGS) as [Rating, string][]).map(([rating, label]) => <button key={rating} type="button" className="button quiet" onClick={() => { setShown(undefined); onRate(card.id, rating, Date.now()); }}>{label}<span className="hint">{nextGap(card, rating)}</span></button>)}
        </div>
      ) : <div><button type="button" className="button" autoFocus onClick={() => setShown(card.id)}>Show answer</button></div>}
      <div><button type="button" className="button quiet" onClick={onExit}>Stop for now</button></div>
    </>
  );
}
