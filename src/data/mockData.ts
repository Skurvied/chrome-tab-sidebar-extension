import { SpacesData } from '../types';

export const mockSpacesData: SpacesData = {
  work: {
    id: "work",
    name: "Work HQ",
    icon: "briefcase",
    color: "#3b82f6",
    items: [
      {
        type: "group",
        id: "group-work-1",
        name: "Project Hydra",
        color: "#8b5cf6",
        isOpen: true,
        items: [
          {
            type: "tab",
            id: "tab-work-1-1",
            title: "Hydra - Figma Designs",
            url: "figma.com",
            favicon: "figma.com",
            isPinned: true,
            isActive: false
          },
          {
            type: "group",
            id: "group-work-1-nest",
            name: "Backend Tasks",
            color: "#db2777",
            isOpen: true,
            items: [
              {
                type: "tab",
                id: "tab-work-1-nest-1",
                title: "API Documentation",
                url: "internal.api",
                favicon: "docs.google.com"
              },
              {
                type: "tab",
                id: "tab-work-1-nest-2",
                title: "Database Schema",
                url: "db.diagram",
                favicon: "lucidchart.com"
              }
            ]
          },
          {
            type: "tab",
            id: "tab-work-1-2",
            title: "Hydra - Jira Board",
            url: "jira.com",
            favicon: "jira.com",
            isAudible: true
          },
        ]
      },
      {
        type: "group",
        id: "group-work-2",
        name: "General Comms",
        color: "#10b981",
        isOpen: true,
        items: [
          {
            type: "tab",
            id: "tab-work-2-1",
            title: "Company Announcements",
            url: "internal.news",
            favicon: "slack.com"
          }
        ]
      },
      {
        type: "tab",
        id: "tab-work-root-1",
        title: "Team Calendar",
        url: "calendar.google.com",
        favicon: "calendar.google.com",
        isActive: true
      }
    ]
  },
  personal: {
    id: "personal",
    name: "Home Base",
    icon: "home",
    color: "#ef4444",
    items: [
      {
        type: "tab",
        id: "tab-pers-1",
        title: "Social Media Feed",
        url: "twitter.com",
        favicon: "twitter.com",
        isAudible: true
      },
      {
        type: "tab",
        id: "tab-pers-2",
        title: "Streaming Service",
        url: "netflix.com",
        favicon: "netflix.com"
      }
    ]
  },
  research: {
    id: "research",
    name: "Lab Notes",
    icon: "flask",
    color: "#f97316",
    items: [
      {
        type: "tab",
        id: "tab-res-1",
        title: "Quantum Entanglement Papers",
        url: "arxiv.org",
        favicon: "scholar.google.com"
      }
    ]
  }
};
