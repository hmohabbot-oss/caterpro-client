"use client";

import { useState } from "react";

interface UserAvatarProps {
  image?: string | null;
  name?: string | null;
  className: string;
}

export default function UserAvatar({ image, name, className }: UserAvatarProps) {
  const initials =
    name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  if (image) {
    return (
      <AvatarImage
        key={image}
        src={image}
        name={name}
        className={className}
        initials={initials}
      />
    );
  }

  return <InitialsAvatar name={name} initials={initials} className={className} />;
}

function AvatarImage({
  src,
  name,
  className,
  initials,
}: {
  src: string;
  name?: string | null;
  className: string;
  initials: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <InitialsAvatar name={name} initials={initials} className={className} />;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- Native images support arbitrary profile URLs and no-referrer requests.
    <img
      src={src}
      alt={`${name || "User"} profile`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`rounded-full object-cover ${className}`}
    />
  );
}

function InitialsAvatar({
  name,
  initials,
  className,
}: {
  name?: string | null;
  initials: string;
  className: string;
}) {
  return (
    <div
      role="img"
      aria-label={`${name || "User"} initials`}
      className={`rounded-full bg-forest text-ivory flex items-center justify-center font-semibold ${className}`}
    >
      {initials}
    </div>
  );
}
