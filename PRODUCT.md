# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Arabic- and bilingual writers, developers, and content editors who need to fix LTR/RTL text direction (often Arabic mixed with English/code) on mobile or desktop.

## Product Purpose

نُسق (nusq) converts text direction between LTR and RTL, with Unicode marks, per-line and mixed-script isolation, Markdown preview, and copy/save. Success = correct readable output with clear preview and quick actions.

## Positioning

Direction-aware conversion plus live Markdown preview and Unicode mark control in one focused tool — not a generic text editor.

## Operating Context

Primary surface is the converter page (Ionic Angular / Capacitor). RTL chrome by default; locale toggle AR/EN. Used on phone (Pixel-class) and desktop browser.

## Capabilities and Constraints

Must keep: mode/target segments, unicode marks select, per-line and isolate-mixed toggles, input/output panels, preview/raw views, stats, copy/save/swap, language toggle, SEO/FAQ section. Stack: Ionic Angular. Brand tokens pinned: accent `#0c6e5f`, Readex Pro / JetBrains Mono, light paper background, RTL.

## Brand Commitments

Name **نُسق** / nusq must remain a strong hero-level brand signal. Accent teal `#0c6e5f`, Readex Pro UI, JetBrains Mono for editors. Light paper theme only. No purple gradients, cream+terracotta, or broadsheet looks.

## Evidence on Hand

Live converter UI under `src/app/modules/converter/`. Dictionaries and SEO copy in i18n. No fabricated testimonials.

## Product Principles

1. Task first: conversion workspace dominates the first screen.
2. Brand clarity without marketing clutter.
3. Breathing room over packed cards.
4. Feature parity over novelty.
5. Mobile-native Ionic patterns over custom chrome.

## Accessibility & Inclusion

RTL-first; bilingual UI; touch-friendly controls; preserve aria labels and live regions on preview/stats.
