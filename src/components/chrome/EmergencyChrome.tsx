import { Link } from "@tanstack/react-router";
import { BookOpen, Info, MapPin, Phone, Settings, ShieldAlert, Users } from "lucide-react";

/** High-contrast emergency navigation. Deliberately plain: no gold decoration. */
export function EmergencyChrome() {
  return (
    <>
      <header className="ll-em-header">
        <div className="ll-em-shell ll-em-header-inner">
          <Link to="/emergency" className="ll-em-wordmark" aria-label="Lifeline emergency home">
            Lifeline <span>Emergency</span>
          </Link>
          <Link to="/learn" className="ll-em-switch">
            <BookOpen aria-hidden="true" className="size-4" />
            Learn
          </Link>
        </div>
      </header>
      <nav className="ll-em-tabs" aria-label="Emergency navigation">
        <Link to="/emergency" className="ll-em-tab ll-em-tab--sos">
          <ShieldAlert aria-hidden="true" />
          SOS
        </Link>
        <Link to="/emergency" hash="first-aid" className="ll-em-tab">
          <Phone aria-hidden="true" />
          First aid
        </Link>
        <Link to="/contacts" className="ll-em-tab">
          <Users aria-hidden="true" />
          Contacts
        </Link>
        <Link to="/monitor" className="ll-em-tab">
          <MapPin aria-hidden="true" />
          Location
        </Link>
        <Link to="/emergency" hash="info" className="ll-em-tab">
          <Info aria-hidden="true" />
          Info
        </Link>
        <Link to="/settings" className="ll-em-tab">
          <Settings aria-hidden="true" />
          Settings
        </Link>
      </nav>
    </>
  );
}
