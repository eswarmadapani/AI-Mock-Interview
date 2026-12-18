export const grokClerkAppearance = {
  cssLayerName: "components",
  variables: {
    colorPrimary: "#1084fe",
    colorDanger: "#ff263c",
    colorSuccess: "#05a95f",
    colorWarning: "#d77f02",
    fontFamily: "var(--font-geist-sans), system-ui, -apple-system, sans-serif",
    fontFamilyButtons:
      "var(--font-geist-sans), system-ui, -apple-system, sans-serif",
    borderRadius: "10px",
  },
  elements: {
    rootBox: "w-full max-w-full",
    cardBox:
      "w-full max-w-full bg-[var(--grok-surface-card)] border border-[var(--grok-border-secondary)] rounded-[var(--grok-radius-card)] shadow-[var(--grok-shadow-md)] overflow-hidden",
    card: "w-full bg-transparent shadow-none border-0 rounded-none p-5 sm:p-7 gap-5",
    header: "gap-1.5 text-center",
    headerTitle:
      "text-[20px] font-semibold tracking-[-0.02em] text-[var(--grok-text-primary)]",
    headerSubtitle: "text-[13.5px] text-[var(--grok-text-secondary)]",
    socialButtonsBlockButton:
      "bg-[var(--grok-surface-elevated)] border border-[var(--grok-border-secondary)] text-[var(--grok-text-primary)] rounded-[var(--grok-radius-control)] hover:bg-[var(--grok-surface-hover)] hover:border-[var(--grok-border-primary)] transition-colors shadow-none",
    socialButtonsBlockButtonText:
      "text-[13.5px] font-medium text-[var(--grok-text-primary)]",
    dividerLine: "bg-[var(--grok-border-secondary)]",
    dividerText: "text-[12px] font-medium text-[var(--grok-text-tertiary)]",
    formFieldLabel:
      "text-[13px] font-medium text-[var(--grok-text-primary)]",
    formFieldInput:
      "bg-[var(--grok-surface-elevated)] text-[var(--grok-text-primary)] border border-[var(--grok-border-secondary)] rounded-[var(--grok-radius-control)] placeholder:text-[var(--grok-text-tertiary)] hover:border-[var(--grok-border-primary)] focus:border-[#1084fe] focus:ring-2 focus:ring-[#1084fe]/25 focus:outline-none transition-colors shadow-none",
    formFieldInputShowPasswordButton:
      "text-[var(--grok-text-secondary)] hover:text-[var(--grok-text-primary)]",
    formButtonPrimary:
      "bg-[var(--grok-btn-primary-bg)] hover:bg-[var(--grok-btn-primary-hover)] text-[var(--grok-btn-primary-text)] rounded-[var(--grok-radius-pill)] font-medium text-[13.5px] h-10 shadow-none transition-colors",
    formButtonReset:
      "text-[#1084fe] hover:text-[var(--grok-accent-hover)] text-[13px] font-medium",
    formFieldAction:
      "text-[#1084fe] hover:text-[var(--grok-accent-hover)] text-[12.5px] font-medium",
    formFieldErrorText: "text-[12.5px] text-[var(--grok-danger)]",
    formFieldSuccessText: "text-[12.5px] text-[var(--grok-success)]",
    formFieldWarningText: "text-[12.5px] text-[var(--grok-warn)]",
    alert:
      "bg-[var(--grok-surface-elevated)] border border-[var(--grok-danger)]/40 text-[var(--grok-text-primary)] rounded-[var(--grok-radius-control)]",
    alertText: "text-[13px] text-[var(--grok-danger)]",
    formResendCodeLink:
      "text-[#1084fe] hover:text-[var(--grok-accent-hover)] font-medium",
    identityPreview:
      "bg-[var(--grok-surface-elevated)] border border-[var(--grok-border-secondary)] rounded-[var(--grok-radius-control)]",
    identityPreviewText: "text-[13.5px] text-[var(--grok-text-primary)]",
    identityPreviewEditButton:
      "text-[#1084fe] hover:text-[var(--grok-accent-hover)]",
    otpCodeFieldInput:
      "bg-[var(--grok-surface-elevated)] text-[var(--grok-text-primary)] border border-[var(--grok-border-secondary)] rounded-[var(--grok-radius-control)] focus:border-[#1084fe] focus:ring-2 focus:ring-[#1084fe]/25",
    footer:
      "bg-transparent border-t border-[var(--grok-border-tertiary)] [&>div]:bg-transparent",
    footerAction: "bg-transparent",
    footerActionText: "text-[13px] text-[var(--grok-text-secondary)]",
    footerActionLink:
      "text-[#1084fe] hover:text-[var(--grok-accent-hover)] font-medium",
    footerPages: "bg-transparent",
    footerPagesLink:
      "text-[12px] text-[var(--grok-text-tertiary)] hover:text-[var(--grok-text-secondary)]",
    userButtonTrigger:
      "rounded-full focus:outline-none focus:ring-2 focus:ring-[#1084fe]/30",
    userButtonAvatarBox:
      "h-8 w-8 ring-1 ring-[var(--grok-border-secondary)]",
    userButtonPopoverCard:
      "bg-[var(--grok-surface-popover)] border border-[var(--grok-border-secondary)] rounded-[var(--grok-radius-card)] shadow-[var(--grok-shadow-md)] text-[var(--grok-text-primary)]",
    userButtonPopoverMain: "bg-[var(--grok-surface-popover)]",
    userButtonPopoverActions: "bg-[var(--grok-surface-popover)]",
    userButtonPopoverActionButton:
      "text-[var(--grok-text-primary)] hover:bg-[var(--grok-surface-hover)] rounded-[var(--grok-radius-control)] transition-colors",
    userButtonPopoverActionButtonText:
      "text-[13px] font-medium text-[var(--grok-text-primary)]",
    userButtonPopoverActionButtonIcon: "text-[var(--grok-text-secondary)]",
    userButtonPopoverFooter:
      "bg-[var(--grok-surface-popover)] border-t border-[var(--grok-border-tertiary)] text-[var(--grok-text-tertiary)]",
    userPreviewMainIdentifier:
      "text-[13.5px] font-medium text-[var(--grok-text-primary)]",
    userPreviewSecondaryIdentifier:
      "text-[12px] text-[var(--grok-text-secondary)]",
  },
};
