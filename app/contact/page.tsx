import Link from 'next/link';
import { pageMetadata } from '@/lib/seo/metadata';
import { ContactForm } from './ContactForm';

export const metadata = pageMetadata({
  title: 'Contact',
  description: 'Send a message to the people who run FreeMeals. You don’t need an account.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <div className="wrap narrow section stack" style={{ justifyItems: 'stretch' }}>
      <h1>Contact us</h1>
      <p>
        Is something wrong with one meal? The quickest way is to <Link className="text-link" href="/food">open it</Link> and
        choose “Report a problem”. For anything else, write to us here.
      </p>
      <ContactForm />
    </div>
  );
}
