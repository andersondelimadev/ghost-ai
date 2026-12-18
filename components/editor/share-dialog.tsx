"use client";

import { Check, Link as LinkIcon, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCollaborators } from "@/hooks/use-collaborators";
import type { Collaborator } from "@/types/collaborator";

interface ShareDialogProps {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShareDialog({ projectId, open, onOpenChange }: ShareDialogProps) {
  const { collaborators, isOwner, isLoading, isBusy, error, invite, remove } =
    useCollaborators(projectId, open);
  const [email, setEmail] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  async function handleInvite(event: FormEvent) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || isBusy) return;
    if (await invite(trimmed)) setEmail("");
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/editor/${projectId}`
      );
    } catch {
      return; // Clipboard is unavailable (e.g. insecure origin): no false "Copied!".
    }
    setIsCopied(true);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setIsCopied(false), 2000);
  }

  return (
    <EditorDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Share project"
      description={
        isOwner || isLoading
          ? "Invite people with the primary email of their account. They can open this project once they sign in."
          : "Only the project owner can invite or remove people."
      }
      footer={
        <Button variant="outline" className="rounded-xl" onClick={handleCopy}>
          {isCopied ? <Check data-icon="inline-start" /> : <LinkIcon data-icon="inline-start" />}
          {isCopied ? "Copied!" : "Copy link"}
        </Button>
      }
    >
      {isOwner && (
        <form onSubmit={handleInvite} className="flex gap-2">
          <Input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            aria-label="Collaborator email"
            autoComplete="off"
            maxLength={254}
            disabled={isBusy}
            className="rounded-xl"
          />
          <Button
            type="submit"
            className="rounded-xl"
            disabled={isBusy || !email.trim()}
          >
            Invite
          </Button>
        </form>
      )}

      {error && (
        <p role="alert" className="text-xs text-error">
          {error}
        </p>
      )}

      <ul aria-label="Collaborators" className="flex max-h-60 flex-col gap-1 overflow-y-auto">
        {isLoading && collaborators.length === 0 && (
          <li className="text-sm text-copy-muted">Loading...</li>
        )}
        {!isLoading && collaborators.length === 0 && (
          <li className="text-sm text-copy-muted">No collaborators yet.</li>
        )}
        {collaborators.map((collaborator) => (
          <CollaboratorRow
            key={collaborator.id}
            collaborator={collaborator}
            canRemove={isOwner}
            disabled={isBusy}
            onRemove={() => remove(collaborator.id)}
          />
        ))}
      </ul>
    </EditorDialog>
  );
}

interface CollaboratorRowProps {
  collaborator: Collaborator;
  canRemove: boolean;
  disabled: boolean;
  onRemove: () => void;
}

function CollaboratorRow({
  collaborator,
  canRemove,
  disabled,
  onRemove,
}: CollaboratorRowProps) {
  const { name, email, imageUrl } = collaborator;

  return (
    <li className="flex items-center gap-3 rounded-xl py-1 pr-1 pl-2">
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt=""
          width={32}
          height={32}
          unoptimized
          className="size-8 shrink-0 rounded-full"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-subtle text-xs font-medium text-copy-secondary uppercase"
        >
          {email[0]}
        </span>
      )}
      <div className="min-w-0 flex-1">
        {name && (
          <p className="truncate text-sm text-copy-primary">{name}</p>
        )}
        <p className="truncate text-xs text-copy-muted">{email}</p>
      </div>
      {canRemove && (
        <Button
          variant="ghost"
          size="icon-sm"
          className="rounded-xl"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Remove ${name ?? email}`}
        >
          <X />
        </Button>
      )}
    </li>
  );
}
