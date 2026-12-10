import { connectToDatabase } from "@/lib/mongodb";
import { FranchiseApplication } from "@/models/FranchiseApplication";
import { CustomerEnquiry } from "@/models/CustomerEnquiry";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function getDashboardData() {
  await connectToDatabase();

  const since = new Date(Date.now() - 14 * DAY_MS);
  const weekAgo = new Date(Date.now() - 7 * DAY_MS);

  const [
    totalFranchise,
    newFranchiseThisWeek,
    totalEnquiries,
    newEnquiriesThisWeek,
    franchiseByStatus,
    enquiryByStatus,
    franchiseByCity,
    franchisePerDay,
    recentFranchise,
    recentEnquiries,
  ] = await Promise.all([
    FranchiseApplication.countDocuments(),
    FranchiseApplication.countDocuments({ createdAt: { $gte: weekAgo } }),
    CustomerEnquiry.countDocuments(),
    CustomerEnquiry.countDocuments({ createdAt: { $gte: weekAgo } }),
    FranchiseApplication.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    CustomerEnquiry.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    FranchiseApplication.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$currentCity", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    FranchiseApplication.aggregate<{ _id: string; count: number }>([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Kolkata" } }, count: { $sum: 1 } } },
    ]),
    FranchiseApplication.find().sort({ createdAt: -1 }).limit(5).select("applicationId fullName currentCity status createdAt").lean(),
    CustomerEnquiry.find().sort({ createdAt: -1 }).limit(5).select("enquiryId name category status createdAt").lean(),
  ]);

  // Build the last 14 days in IST, filling days with no submissions as zero.
  const countsByDay = new Map(franchisePerDay.map((row) => [row._id, row.count]));
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(Date.now() - (13 - index) * DAY_MS);
    const key = date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    return { day: key, count: countsByDay.get(key) ?? 0 };
  });

  return {
    totalFranchise,
    newFranchiseThisWeek,
    totalEnquiries,
    newEnquiriesThisWeek,
    franchiseByStatus,
    enquiryByStatus,
    franchiseByCity,
    days,
    recentFranchise,
    recentEnquiries,
  };
}
