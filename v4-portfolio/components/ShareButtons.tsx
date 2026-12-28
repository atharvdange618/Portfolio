"use client";

import { FaXTwitter, FaLinkedinIn, FaLink, FaCheck } from "react-icons/fa6";
import { useState } from "react";
import { playSound } from "@/lib/sound";

interface ShareButtonsProps {
  title: string;
  description: string;
  slug: string;
}

export function ShareButtons({ title, description, slug }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const url = `https://www.atharvdange.com/blogs/${slug}`;
  const shareText = `${title} - ${description}`;

  const shareLinks = [
    {
      name: "X",
      icon: FaXTwitter,
      href: `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`,
    },
    {
      name: "LinkedIn",
      icon: FaLinkedinIn,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
  ];

  const copyLink = async () => {
    await navigator.clipboard.writeText(url);
    playSound("copy");
    setCopied(true);
    const announcer = document.getElementById("copy-announcer");
    if (announcer) announcer.textContent = "Link copied to clipboard";
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2">
      {shareLinks.map((link) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${link.name}`}
          className="flex items-center justify-center hit w-9 h-9 rounded-[4px] border border-border text-comment hover:text-fg hover:bg-hover active:scale-[0.97] transition-[color,background-color,transform] duration-150 cursor-pointer"
        >
          <link.icon className="w-3.5 h-3.5" />
          <span className="sr-only"> (opens in new tab)</span>
        </a>
      ))}
      <button
        type="button"
        onClick={copyLink}
        aria-label={copied ? "Copied!" : "Copy link"}
        className="flex items-center justify-center hit w-9 h-9 rounded-[4px] border border-border text-comment hover:text-fg hover:bg-hover active:scale-[0.97] transition-[color,background-color,transform] duration-150 cursor-pointer"
      >
        {copied ? (
          <FaCheck className="w-3.5 h-3.5 text-green" />
        ) : (
          <FaLink className="w-3.5 h-3.5" />
        )}
      </button>
    </div>
  );
}
