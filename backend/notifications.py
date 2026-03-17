import os
import httpx
from typing import Optional

class NotificationService:
    def __init__(self):
        self.slack_webhook_url = os.getenv("SLACK_WEBHOOK_URL")
        self.teams_webhook_url = os.getenv("TEAMS_WEBHOOK_URL")

    async def notify_onboarding_milestone(self, developer_name: str, milestone: str):
        """Sends a notification to Slack/Teams when a developer completes a step."""
        message = f"🚀 **Onboarding Milestone**: {developer_name} has completed the **{milestone}** module!"
        
        if self.slack_webhook_url:
            await self._send_slack(message)
        
        if self.teams_webhook_url:
            await self._send_teams(message)

    async def _send_slack(self, message: str):
        try:
            async with httpx.AsyncClient() as client:
                await client.post(self.slack_webhook_url, json={"text": message})
        except Exception as e:
            print(f"Failed to send Slack notification: {e}")

    async def _send_teams(self, message: str):
        try:
            async with httpx.AsyncClient() as client:
                await client.post(self.teams_webhook_url, json={"text": message})
        except Exception as e:
            print(f"Failed to send Teams notification: {e}")

notification_service = NotificationService()
