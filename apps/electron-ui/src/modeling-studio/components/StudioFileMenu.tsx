import { useEffect, useRef, useState } from "react";
import { PART_TEMPLATES, type PartTemplateId } from "../controllers/documentController";

interface StudioFileMenuProps {
  mode: "part" | "assembly";
  onNewPart: (partId: string, templateId: PartTemplateId) => void;
}

export function StudioFileMenu({ mode, onNewPart }: StudioFileMenuProps): React.JSX.Element | null {
  const [open, setOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [partName, setPartName] = useState("new_part");
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent): void => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setNewOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  if (mode !== "part") return null;

  return (
    <div className="modeling-studio__file-menu" ref={rootRef}>
      <button
        type="button"
        className="modeling-studio__file-trigger"
        data-testid="studio-file-menu"
        onClick={() => setOpen((value) => !value)}
      >
        File
      </button>
      {open ? (
        <div className="modeling-studio__file-dropdown" role="menu">
          <button type="button" role="menuitem" data-testid="studio-file-new" onClick={() => setNewOpen((v) => !v)}>
            New Part…
          </button>
          {newOpen ? (
            <div className="modeling-studio__new-part-panel" data-testid="studio-new-part-panel">
              <label>
                Part name
                <input
                  value={partName}
                  onChange={(e) => setPartName(e.target.value)}
                  data-testid="studio-new-part-name"
                />
              </label>
              {PART_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  className="modeling-studio__template-btn"
                  data-testid={`studio-template-${template.id}`}
                  onClick={() => {
                    onNewPart(partName.trim() || "new_part", template.id);
                    setOpen(false);
                    setNewOpen(false);
                  }}
                >
                  <strong>{template.label}</strong>
                  <span>{template.description}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
