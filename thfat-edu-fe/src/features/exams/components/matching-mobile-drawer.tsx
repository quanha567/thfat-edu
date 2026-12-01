"use client";

import { ChemRenderer } from "@/components/chemistry/chem-renderer";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Check } from "lucide-react";

import { type TMatchingOption } from "./matching.types";

export type TMatchingMobileDrawerProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  subItemLabel: string;
  subItemContent: string;
  options: TMatchingOption[];
  selectedLetter: string;
  onSelect: (letter: string) => void;
};

export function MatchingMobileDrawer({
  isOpen,
  onOpenChange,
  subItemLabel,
  subItemContent,
  options,
  selectedLetter,
  onSelect,
}: TMatchingMobileDrawerProps) {
  const selectedUpper = selectedLetter.trim().toUpperCase();

  const handleSelect = (letter: string) => {
    onSelect(letter);
    onOpenChange(false);
  };

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader className="border-border/60 border-b pb-3 text-left">
          <DrawerTitle className="text-foreground text-base font-bold">
            Ghép phương án cho Ý {subItemLabel}
          </DrawerTitle>
          <DrawerDescription asChild>
            <div className="text-muted-foreground mt-1 line-clamp-2 text-xs">
              <ChemRenderer content={subItemContent} />
            </div>
          </DrawerDescription>
        </DrawerHeader>

        <div className="max-h-[55vh] space-y-2 overflow-y-auto p-4">
          {options.map((opt) => {
            const isSelected = selectedUpper === opt.letter;

            return (
              <button
                key={opt.letter}
                type="button"
                onClick={() => handleSelect(opt.letter)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all active:scale-[0.99] ${
                  isSelected
                    ? "border-primary-500 bg-primary-50/80 ring-primary-500 shadow-xs ring-1"
                    : "border-border bg-card hover:bg-muted"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                    isSelected ? "bg-primary-600 text-white" : "bg-muted text-foreground"
                  }`}
                >
                  {opt.letter}
                </span>

                <div className="text-foreground min-w-0 flex-1 text-xs leading-relaxed">
                  <ChemRenderer content={opt.content || opt.raw} />
                </div>

                {isSelected && <Check className="text-primary-600 mt-0.5 h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        <DrawerFooter className="border-border/60 border-t pt-3">
          {selectedUpper && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSelect("")}
              className="text-muted-foreground hover:text-neutral-900"
            >
              Bỏ chọn phương án
            </Button>
          )}
          <DrawerClose asChild>
            <Button variant="ghost" size="sm">
              Đóng
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
