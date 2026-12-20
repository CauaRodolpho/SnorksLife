/** Process-local rolling budget; failures also consume capacity. */
export class RequestBudget {
  private times: number[] = []
  constructor(private readonly perMinute: number, private readonly perDay: number) {}
  acquire(now = Date.now()): boolean {
    this.times = this.times.filter(time => time > now - 86_400_000)
    if (this.times.length >= this.perDay || this.times.filter(time => time > now - 60_000).length >= this.perMinute) return false
    this.times.push(now)
    return true
  }
}
