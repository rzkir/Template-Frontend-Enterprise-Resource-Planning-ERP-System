"use client";

import * as React from "react";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { cn } from "@/lib/utils";

export function FormDialog({
    open,
    onOpenChange,
    title,
    description,
    icon: Icon = Plus,
    children,
    submitLabel = "Simpan",
    cancelLabel = "Batal",
    onSubmit,
    className,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: string;
    icon?: React.ComponentType<{ className?: string }>;
    children: React.ReactNode;
    submitLabel?: string;
    cancelLabel?: string;
    onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
    className?: string;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={cn("flex min-h-160 max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-180", className)}>
                <DialogHeader className="border-b border-border p-6 pr-12 text-left">
                    <div className="mb-2 grid size-10 place-items-center rounded-xl bg-accent text-primary">
                        <Icon className="size-5" />
                    </div>
                    <DialogTitle className="text-xl tracking-[-0.03em]">{title}</DialogTitle>
                    {description ? <DialogDescription>{description}</DialogDescription> : null}
                </DialogHeader>
                <form className="flex min-h-0 flex-1 flex-col" onSubmit={onSubmit}>
                    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">{children}</div>
                    <DialogFooter className="mx-0 mb-0 flex-row rounded-t-none">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-11 flex-1 rounded-xl shadow-none">
                            {cancelLabel}
                        </Button>
                        <Button type="submit" className="h-11 flex-1 rounded-xl">
                            {submitLabel}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export function DialogField({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
    return (
        <label className={cn("block text-sm font-medium", className)}>
            {label}
            {children}
        </label>
    );
}

export function DialogSelect({
    label,
    value,
    onValueChange,
    options,
    placeholder,
}: {
    label: string;
    value: string;
    onValueChange: (value: string) => void;
    options: { value: string; label: string }[];
    placeholder?: string;
}) {
    return (
        <DialogField label={label}>
            <Select value={value} onValueChange={(next) => next && onValueChange(next)}>
                <SelectTrigger className="mt-2 h-11 w-full rounded-xl">
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </DialogField>
    );
}

export function DialogInput({ label, className, ...props }: { label: string } & React.ComponentProps<typeof Input>) {
    return (
        <DialogField label={label}>
            <Input className={cn("mt-2 h-11 rounded-xl font-normal shadow-none", className)} {...props} />
        </DialogField>
    );
}
