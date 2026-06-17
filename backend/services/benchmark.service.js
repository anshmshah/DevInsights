class BenchmarkEngine {
  rank(finalScore) {
    let percentileRanking = "Top 50% of General Projects";
    let category = "General";

    if (finalScore >= 90) {
      category = "Enterprise Production Projects";
      percentileRanking = "Top 5% of Enterprise Projects";
    } else if (finalScore >= 80) {
      category = "Startup Production Projects";
      percentileRanking = "Top 20% of Startup Projects";
    } else if (finalScore >= 65) {
      category = "Fresher Projects";
      percentileRanking = "Top 15% of Fresher Projects";
    } else if (finalScore >= 50) {
      category = "Internship Projects";
      percentileRanking = "Top 20% of Internship Projects";
    } else {
      category = "Beginner Projects";
      percentileRanking = "Bottom 50%";
    }

    return { category, percentileRanking };
  }
}

module.exports = new BenchmarkEngine();
