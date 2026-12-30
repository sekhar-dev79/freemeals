import Link from 'next/link';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: 'Terms',
  description: 'The simple rules for using FreeMeals, and what we can and can’t promise.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <div className="wrap section">
      <div className="prose">
        <h1>Terms of use</h1>
        <p className="muted">Last updated 30 December 2026</p>
        <p>By using this site you agree to these terms. They are short, and written to be read.</p>

        <h2>Meal listings</h2>
        <ul>
          <li>Listings come from the public and from organisers. We don’t run the meals or prepare the food.</li>
          <li>An admin reviews each listing before it appears, but we can’t promise that a meal will take place or that its details are still right. Confirm with the organiser before you travel.</li>
          <li>We can’t check food safety, ingredients or allergens. Ask the organiser.</li>
          <li>Every meal here must be free and open to anyone. If someone asks you for money, don’t pay, and report the listing.</li>
          <li>We never take payments or collect donations for individuals.</li>
        </ul>

        <h2>When you send us something</h2>
        <ul>
          <li>Send only what you know to be true, and what you have the right to share.</li>
          <li>Don’t include other people’s private details without their permission.</li>
          <li>You let us publish, edit and remove the listing. We may refuse or remove anything.</li>
        </ul>

        <h2>Tools</h2>
        <ul>
          <li>The tools are free and provided as they are. Keep your original files, and check the result before you rely on it.</li>
          <li>Calculator results are estimates. They aren’t financial, academic or legal advice.</li>
          <li>Use the tools only with files you have the right to use.</li>
        </ul>

        <h2>Free resources</h2>
        <p>Other organisations run the sites we link to. We choose them with care, but we don’t control what they offer and don’t earn anything from the links.</p>

        <h2>What we are responsible for</h2>
        <p>We do our best to keep the site correct and available, but can’t guarantee it. As far as the law allows, we aren’t liable for losses that come from using the site. Nothing here removes rights the law gives you.</p>

        <h2>Fair use</h2>
        <p>Don’t try to break the site, overload it, copy private information from it, or use it to mislead people.</p>

        <h2>Software we use</h2>
        <p>
          The audio and video tools run <a className="text-link" href="https://ffmpeg.org/" rel="noreferrer">FFmpeg</a>, which is free software
          under the GNU General Public License, through <a className="text-link" href="https://github.com/ffmpegwasm/ffmpeg.wasm" rel="noreferrer">ffmpeg.wasm</a>.
          Its source code is available at those links. Address search uses data from <a className="text-link" href="https://www.openstreetmap.org/copyright" rel="noreferrer">OpenStreetMap contributors</a>.
        </p>

        <h2>Changes and questions</h2>
        <p>If we change these terms, we will update the date at the top. <Link className="text-link" href="/contact">Contact us</Link> with any questions.</p>
      </div>
    </div>
  );
}
