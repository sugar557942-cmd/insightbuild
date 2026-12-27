import { ArrowUpRight, Phone } from 'lucide-react';
import { dialNumber, email, phone } from '@/lib/contact';

export function BusinessPhone() {
  return <a className="ib-phone" href={`tel:${dialNumber}`}>
    <Phone size={16} aria-hidden="true"/>
    <span className="sr-only">인사이트빌드 전화 문의 </span>{phone}
  </a>;
}

export function ContactLinks() {
  return <div className="ib-contacts">
    <BusinessPhone/>
    <a href={`mailto:${email}`}>{email} <ArrowUpRight size={17} aria-hidden="true"/></a>
  </div>;
}
