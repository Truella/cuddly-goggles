/**
 * Enhanced Tour Storage Utility
 * Handles progress tracking, completion state, and permanent dismissal
 */

export interface TourProgressData {
	stepIndex: number;
	timestamp: number;
	completed?: boolean;
	dismissed?: boolean;
}

export class TourStorage {
	private progressKey: string;
	private dismissKey: string;
	private EXPIRY_DAYS = 7;

	constructor(tourId: string) {
		this.progressKey = `tour_progress_${tourId}`;
		this.dismissKey = `tour_dismissed_${tourId}`;
	}

	/**
	 * Save current step progress
	 * User can resume from this step if they close the tour
	 */
	public saveProgress(stepIndex: number): void {
		try {
			const data: TourProgressData = {
				stepIndex,
				timestamp: Date.now(),
			};
			localStorage.setItem(this.progressKey, JSON.stringify(data));
			console.log("💾 Progress saved:", stepIndex);
		} catch (error) {
			console.warn("Unable to save tour progress:", error);
		}
	}

	/**
	 * Get saved progress
	 * Returns null if no progress, expired, or completed/dismissed
	 */
	public getProgress(): number | null {
		try {
			// Check if permanently dismissed first
			if (this.isPermanentlyDismissed()) {
				return null;
			}

			const data = localStorage.getItem(this.progressKey);
			if (!data) return null;

			const parsed: TourProgressData = JSON.parse(data);

			// Don't resume if tour was completed
			if (parsed.completed) {
				return null;
			}

			// Check if progress expired (older than 7 days)
			const expiryTime = this.EXPIRY_DAYS * 24 * 60 * 60 * 1000;
			if (Date.now() - parsed.timestamp > expiryTime) {
				console.log("⏰ Progress expired, starting fresh");
				this.clearProgress();
				return null;
			}

			console.log("🔄 Resuming from step:", parsed.stepIndex);
			return parsed.stepIndex;
		} catch (error) {
			console.warn("Unable to read tour progress:", error);
			return null;
		}
	}

	/**
	 * Mark tour as completed
	 * Completed tours won't auto-start but can be manually triggered
	 */
	public markCompleted(): void {
		try {
			const data: TourProgressData = {
				stepIndex: -1,
				timestamp: Date.now(),
				completed: true,
			};
			localStorage.setItem(this.progressKey, JSON.stringify(data));
			console.log("✅ Tour marked as completed");
		} catch (error) {
			console.warn("Unable to mark tour as completed:", error);
		}
	}

	/**
	 * Check if tour was completed
	 */
	public isCompleted(): boolean {
		try {
			const data = localStorage.getItem(this.progressKey);
			if (!data) return false;

			const parsed: TourProgressData = JSON.parse(data);
			return parsed.completed === true;
		} catch (error) {
			return false;
		}
	}

	/**
	 * Permanently dismiss tour - will NEVER show again
	 * This is different from completion - used when user clicks "Don't show again"
	 */
	public markPermanentlyDismissed(): void {
		try {
			const data = {
				dismissed: true,
				timestamp: Date.now(),
			};
			localStorage.setItem(this.dismissKey, JSON.stringify(data));
			// Also clear progress
			this.clearProgress();
			console.log("🚫 Tour permanently dismissed");
		} catch (error) {
			console.warn("Unable to dismiss tour:", error);
		}
	}

	/**
	 * Check if tour was permanently dismissed
	 */
	public isPermanentlyDismissed(): boolean {
		try {
			const data = localStorage.getItem(this.dismissKey);
			if (!data) return false;

			const parsed = JSON.parse(data);
			return parsed.dismissed === true;
		} catch (error) {
			return false;
		}
	}

	/**
	 * Clear progress (but not dismissal state)
	 */
	public clearProgress(): void {
		try {
			localStorage.removeItem(this.progressKey);
			console.log("🧹 Progress cleared");
		} catch (error) {
			console.warn("Unable to clear tour progress:", error);
		}
	}

	/**
	 * Reset everything - useful for testing or allowing user to restart
	 */
	public resetAll(): void {
		try {
			localStorage.removeItem(this.progressKey);
			localStorage.removeItem(this.dismissKey);
			console.log("🔄 All tour data reset");
		} catch (error) {
			console.warn("Unable to reset tour data:", error);
		}
	}

	/**
	 * Get all tour data for debugging
	 */
	public getDebugInfo(): {
		progress: TourProgressData | null;
		dismissed: boolean;
		hasProgress: boolean;
	} {
		return {
			progress: this.getProgressData(),
			dismissed: this.isPermanentlyDismissed(),
			hasProgress: this.getProgress() !== null,
		};
	}

	private getProgressData(): TourProgressData | null {
		try {
			const data = localStorage.getItem(this.progressKey);
			return data ? JSON.parse(data) : null;
		} catch {
			return null;
		}
	}
}
