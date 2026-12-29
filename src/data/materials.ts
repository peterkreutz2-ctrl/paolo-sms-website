// Informationsmaterialien. Neue Materialien: Eintrag ergänzen, Datei unter
// public/materialien/ ablegen (nur freigegebene Dateien!), `availability` auf
// 'download' setzen und `href` eintragen. Mehr ist nicht nötig.
//
// availability:
//   download   – öffentliche Datei auf dieser Website (PDF bevorzugt)
//   external   – externer Link (verlässt die Website)
//   in-app     – nur innerhalb einer PAOLO-Installation, nach Anmeldung
//   on-request – nicht öffentlich, auf Anfrage
//   pending    – für die Veröffentlichung vorgesehen, noch nicht freigegeben
//
// `releaseNote` erscheint öffentlich als Hinweis „Nicht freigegeben" und wird vom
// Release-Check gezählt. Nur neutrale Aussagen: keine Dateinamen, Pfade, internen
// Adressen oder Rechtefragen im Detail (diese stehen in der lokalen Freigabeliste).
// Vor dem Livegang leer lassen.

export type Availability = 'download' | 'external' | 'in-app' | 'in-package' | 'on-request' | 'pending';

export type GroupId = 'kennenlernen' | 'vorstellen' | 'einfuehrung' | 'anwendung' | 'technik';

export interface Material {
  id: string;
  group: GroupId;
  title: string;
  audience: string;
  purpose: string;
  availability: Availability;
  format?: string;
  /** Umfang bzw. Dauer, soweit bekannt */
  extent?: string;
  version?: string;
  stand?: string;
  href?: string;
  license?: MaterialLicense;
  /** Kennzeichnet Dokumente mit KI-generierten Diagrammen oder Illustrationen. */
  aiGeneratedContent?: boolean;
  releaseNote?: string;
}

export interface MaterialLicense {
  id: 'CC-BY-4.0';
  name: string;
  href: string;
  attribution: string;
}

export const MATERIAL_LICENSE: MaterialLicense = {
  id: 'CC-BY-4.0',
  name: 'CC BY 4.0',
  href: 'https://creativecommons.org/licenses/by/4.0/',
  attribution: 'PAOLO-Team – paolo-sms.de',
};

/**
 * Veröffentlichtes Quellpaket. Das Archiv ist ein Anhang des GitHub-Release
 * dieses öffentlichen Website-Repositorys: Der Download braucht kein Konto, und
 * GitHub zählt die Abrufe je Datei. Die Prüfsummendatei liegt unabhängig davon
 * unter public/downloads/. Ältere Pakete bleiben dort unter ihrer Adresse.
 */
export interface ReleasePackage {
  title: string;
  version: string;
  stand: string;
  format: string;
  size: string;
  description: string;
  /** Absolute Adresse des Release-Anhangs. */
  packageHref: string;
  releasePageHref: string;
  checksumHref: string;
  checksumFile: string;
  packageFile: string;
  commit: string;
  sha256: string;
  license: string;
}

export const releasePackage: ReleasePackage = {
  title: 'PAOLO SMS – Quellpaket',
  version: 'R1.0.1',
  stand: '29.12.2026',
  format: 'TAR.GZ',
  size: '3.224.894 Bytes',
  description:
    'Fehlerbehebungs- und Sicherheitsrelease für kontrollierte Produktivinstallationen. Das Paket enthält Quellcode und Dokumentation für Installation, Aktualisierung, Sicherung und Wiederherstellung auf eigener Infrastruktur.',
  packageHref: 'https://github.com/peterkreutz2-ctrl/paolo-sms-website/releases/download/R1.0.1/paolo-sms-R1.0.1.tar.gz',
  releasePageHref: 'https://github.com/peterkreutz2-ctrl/paolo-sms-website/releases/tag/R1.0.1',
  checksumHref: '/downloads/paolo-sms-R1.0.1.SHA256SUMS',
  packageFile: 'paolo-sms-R1.0.1.tar.gz',
  checksumFile: 'paolo-sms-R1.0.1.SHA256SUMS',
  commit: '237823d3a573fb8c0f73f73a8848a06c79978842',
  sha256: 'f032efe0b1a204e89f46b22dca42150650535424803034d36aa56bd982e5db1a',
  license: 'GPL-3.0-or-later',
};

export const groups: { id: GroupId; title: string; audience: string }[] = [
  {
    id: 'kennenlernen',
    title: 'PAOLO kennenlernen',
    audience: 'Verantwortliche ohne Vorkenntnisse – 5 bis 10 Minuten',
  },
  {
    id: 'vorstellen',
    title: 'PAOLO im Verein oder in der Flugschule vorstellen',
    audience: 'Vorstand, Schulleitung und Safety Manager, die PAOLO intern vorstellen',
  },
  {
    id: 'einfuehrung',
    title: 'Die Einführung vorbereiten',
    audience: 'Leitung, Betreiber und IT-Dienstleister',
  },
  {
    id: 'anwendung',
    title: 'In der Anwendung',
    audience: 'Meldende und Mitarbeitende einer PAOLO-Installation',
  },
  {
    id: 'technik',
    title: 'Technik und Mitwirkung',
    audience: 'Entwicklerinnen, Entwickler und IT-Dienstleister',
  },
];

export const materials: Material[] = [
  {
    id: 'factsheet',
    group: 'kennenlernen',
    title: 'Factsheet',
    audience: 'Vorstand, Schulleitung, Interessierte',
    purpose: 'Eine Seite: Was PAOLO ist, wer was davon hat, wie der Betrieb aussieht und welche Lizenz gilt.',
    availability: 'download',
    format: 'PDF',
    extent: '1 Seite',
    version: '1.5',
    stand: '27.11.2026',
    href: '/materialien/PAOLO-SMS_Factsheet_R1.0_V1.5.pdf',
    license: MATERIAL_LICENSE,
    aiGeneratedContent: false,
  },
  {
    id: 'promo',
    group: 'kennenlernen',
    title: 'Video „PAOLO Promo1"',
    audience: 'Alle Interessierten',
    purpose: 'Kurzvorstellung von PAOLO im Video.',
    availability: 'external',
    format: 'Video (externer Link)',
    href: 'https://www.youtube.com/watch?v=6b8VwUDiiHQ',
  },
  {
    id: 'vorstellung',
    group: 'vorstellen',
    title: 'PAOLO vorstellen – Entscheidungspräsentation',
    audience: 'Vorstand, Schulleitung, Safety Manager',
    purpose: 'Eine kompakte, selbsterklärende Präsentation für Vereinsvorstände und Flugschulleitungen. Sie unterstützt die Entscheidung über die Einführung von PAOLO und kann ohne begleitenden Vortrag gelesen werden.',
    availability: 'download',
    format: 'PDF',
    extent: '9 Seiten',
    version: '0.4',
    stand: '27.11.2026',
    href: '/materialien/PAOLO-SMS_Entscheidungspraesentation_R1.0_V0.4.pdf',
    license: MATERIAL_LICENSE,
    aiGeneratedContent: true,
  },
  {
    id: 'einfuehrung',
    group: 'einfuehrung',
    title: 'Einführung und Betrieb von PAOLO SMS',
    audience: 'Leitung, Betreiber, IT-Dienstleister',
    purpose: 'Leitfaden für Vereine und Flugschulen: Rollen benennen, Betriebsweg wählen, einrichten, Betrieb aufnehmen.',
    availability: 'download',
    format: 'PDF',
    extent: '13 Seiten',
    version: '1.2',
    stand: '28.11.2026',
    href: '/materialien/PAOLO-SMS_Einfuehrung-Betrieb_R1.0_V1.2.pdf',
    license: MATERIAL_LICENSE,
    aiGeneratedContent: false,
  },
  {
    id: 'handbuch',
    group: 'einfuehrung',
    title: 'PAOLO-SMS-Handbuch',
    audience: 'Safety Manager, Leitung',
    purpose: 'Ein Nachschlagewerk zu den Grundlagen und Methoden des Sicherheitsmanagements im Luftsport sowie deren Umsetzung mit PAOLO. Es dient der Vertiefung und ist keine Voraussetzung für die Einführung oder den Betrieb.',
    availability: 'pending',
    format: 'PDF',
  },
  {
    id: 'hilfe',
    group: 'anwendung',
    title: 'Rollenbezogene Anwendungshilfe',
    audience: 'Administrator, Safety Manager, Safety Assistant',
    purpose: 'Hilfetexte je Rolle und Nachschlagedokumente (Glossar, Berechtigungen, Datenschutzbetrieb, Backup) direkt in der Anwendung.',
    availability: 'in-app',
    format: 'In der Anwendung nach Anmeldung',
  },
  {
    id: 'vorlagen',
    group: 'anwendung',
    title: 'Dokumentvorlagen',
    audience: 'Safety Manager',
    purpose: 'Fertige Vorlagen für Sicherheitsrichtlinie, SMS-Handbuch, Notfallplan, Protokoll der Sicherheitsbesprechung, Sicherheitshinweis, Checkliste und Bedienungsanleitung.',
    availability: 'in-app',
    format: 'In der Anwendung nach Anmeldung',
  },
  {
    id: 'technik',
    group: 'technik',
    title: 'Technische Dokumentation',
    audience: 'Entwicklerinnen, Entwickler, IT-Dienstleister',
    purpose: 'Installation, Datenbankmigrationen, Updates, Backup und Architektur.',
    availability: 'in-package',
    format: 'Im Quellpaket enthalten',
  },
];
