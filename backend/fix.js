const fs = require('fs');
let code = fs.readFileSync('src/admin/admin.service.ts', 'utf-8');
code = code.replace('status: "approved" | "rejected"', 'status: "approved" | "rejected" | "suspended"');
code = code.replace('totalRevenue: revenueResult._sum.amount ?? 0,', 'totalTicketRevenue: revenueResult._sum.amount ?? 0,\n      totalSaasRevenue: await this.prisma.organizerSubscription.findMany({ include: { plan: true } }).then(subs => subs.reduce((acc, sub) => acc + (sub.plan?.price || 0), 0)),\n      totalRevenue: (revenueResult._sum.amount ?? 0) + await this.prisma.organizerSubscription.findMany({ include: { plan: true } }).then(subs => subs.reduce((acc, sub) => acc + (sub.plan?.price || 0), 0)),');
const idx = code.lastIndexOf('}');
if (idx !== -1) {
    code = code.substring(0, idx) +   /* Subscription Plans */
  async getSubscriptionPlans() {
    return this.prisma.subscriptionPlan.findMany({ orderBy: { price: 'asc' } });
  }

  async createSubscriptionPlan(data: any) {
    return this.prisma.subscriptionPlan.create({ data });
  }

  async updateSubscriptionPlan(id: string, data: any) {
    return this.prisma.subscriptionPlan.update({ where: { id }, data });
  }

  async deleteSubscriptionPlan(id: string) {
    return this.prisma.subscriptionPlan.delete({ where: { id } });
  }
}
;
}
fs.writeFileSync('src/admin/admin.service.ts', code, 'utf-8');
