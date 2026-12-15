import StatCardContainer from "../components/sections/AdminDashboard/StatCardContainer";
import ChartContainer from "../components/sections/AdminDashboard/ChartContainer";
import ReservationsTableContainer from "../components/sections/AdminDashboard/ReservationsTableContainer";
function Dashboard() {
    return (
        <>

            <StatCardContainer />
            <ChartContainer />
            <ReservationsTableContainer />
        </>
    );
}
export default Dashboard