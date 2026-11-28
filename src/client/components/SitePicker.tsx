import type { Site } from '../../shared/types';

interface Props {
  sites: Site[];
  value: string;
  onChange: (siteId: string) => void;
}

export function SitePicker({ sites, value, onChange }: Props) {
  return (
    <label className="field">
      Sede
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {sites.map((site) => (
          <option key={site.id} value={site.id}>
            {site.name}
          </option>
        ))}
      </select>
    </label>
  );
}
