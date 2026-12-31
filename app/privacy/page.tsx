import Link from 'next/link';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: 'Privacy',
  description: 'What FreeMeals stores, what stays on your device, and who can see what you send us.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <div className="wrap section">
      <div className="prose">
        <h1>Privacy</h1>
        <p className="muted">Last updated 30 December 2026</p>
        <p>In short: your files and your location stay on your device. We store only what you choose to send us through a form. We use no analytics, no advertising and no tracking cookies.</p>

        <h2>The tools</h2>
        <p>Files you open in a tool are processed by your own browser. They are never uploaded to us or to anyone else. Text you paste is treated the same way.</p>
        <p>Flashcards, your to-do list, favourite and recent tools, saved meals and your choice of colours are saved in your browser’s storage, on your device. We can’t see them. Clearing this site’s data in your browser removes them.</p>
        <p>The voice recorder asks to use your microphone. The recording stays on the page until you download it or leave.</p>

        <h2>Finding meals</h2>
        <p>If you choose “Find meals near me”, your browser works out the distances itself. Your location isn’t sent to us, saved, or put in the page address.</p>
        <p>If you open the map view, its pictures come from OpenStreetMap. Like any website, it can then see your internet address and the area shown on the map, which may be where you are. The list view doesn’t contact it.</p>
        <p>Map and directions links open Google Maps, which has its own privacy policy. We don’t collect anything about people who go to a meal.</p>

        <h2>When you add a meal</h2>
        <ul>
          <li><strong>Public once approved:</strong> the name, type, address, map location, times, description and organiser’s name.</li>
          <li><strong>Private:</strong> your phone number or email. Only our admins can see it, to check the details, unless you ask for it to be shown on the listing.</li>
          <li><strong>Address search:</strong> pressing “Find this address” sends the address you typed to OpenStreetMap’s search service.</li>
          <li><strong>“I’m at the meal now”:</strong> this saves your current position as the meal’s location, so use it only when you are there.</li>
        </ul>

        <h2>Reports and messages</h2>
        <p>Only admins can read these. We don’t ask who you are. If you leave an email or phone number so that we can reply, we use it only for that.</p>

        <h2>Stopping spam</h2>
        <p>When you send a form, we turn your internet address into a code that can’t be turned back, and use it to limit how many forms one connection can send. Codes older than a day are deleted when the next form arrives.</p>

        <h2>Who else is involved</h2>
        <p>Vercel hosts this site and Supabase stores the listings and messages. Like any web host, their systems handle your internet address in order to deliver pages, and may keep short-term logs. We don’t sell or share your information with anyone else.</p>

        <h2>How long we keep things</h2>
        <p>Listings, contacts, reports and messages are kept until an admin deletes them. Deleting a listing also deletes its contact and reports. Changes that admins make are recorded in a log that only admins can see. When a listing is deleted, the log keeps a copy of its public details.</p>

        <h2>Your choices</h2>
        <p>You can ask us to show, correct or delete anything you sent us. <Link className="text-link" href="/contact">Send us a message</Link>, say which listing or message it is about, and leave a way to reach you so that we can check it is yours.</p>
      </div>
    </div>
  );
}
