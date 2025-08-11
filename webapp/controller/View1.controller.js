sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], (Controller, JSONModel) => {
    "use strict";
    return Controller.extend("calanderapp.controller.View1", {
        onInit: function () {
            var oModel = new JSONModel("model/Attendances.json");
            this.getView().setModel(oModel, "Attendances");
            this.onPressCalendar();
            this.fetchAndHighlightDates();
        }, 

        onPressCalendar: function () {
            var oView = this.getView();
            oView.byId("calendar1").setVisible(true);
            oView.byId("legend1").setVisible(true);
            oView.byId("table1").setVisible(false);
        },

        onPressItems: function () {
            var oView = this.getView();
            oView.byId("calendar1").setVisible(false);
            oView.byId("legend1").setVisible(false);
            oView.byId("table1").setVisible(true);
        },

        fetchAndHighlightDates: function () {
            var that = this;
            fetch('model/Attendances.json')
                .then(response => response.json())
                .then(data => {
                    const attendancesArray = data.Attendances;
                    const datesWithStatus = attendancesArray.map(attendanceObject => {
                        const dateString = attendanceObject.Date;
                        const status = attendanceObject['Attendance Status'];
                        return {
                            date: that.parseDate(dateString),
                            status: status
                        };
                    });
                    that.highlightDates(datesWithStatus);
                })
                .catch(error => {
                    console.error('Error:', error);
                });
        },

        parseDate: function (dateString) {
            const [day, month, year] = dateString.split('.');
            return new Date(year, month - 1, day); // Month is 0-based
        },

        highlightDates: function (datesWithStatus) {
            var oCal = this.getView().byId("calendar1");
            datesWithStatus.forEach(item => {
                var oDateTypeRange;
                switch (item.status) {
                    case 'Absent':
                        oDateTypeRange = new sap.ui.unified.DateTypeRange({
                            startDate: item.date,
                            type: sap.ui.unified.CalendarDayType.Type08 
                        });
                        break;
                    case 'Present':
                        oDateTypeRange = new sap.ui.unified.DateTypeRange({
                            startDate: item.date,
                            type: sap.ui.unified.CalendarDayType.Type12 
                        });
                        break;
                    case 'EC - Mispunch':
                        oDateTypeRange = new sap.ui.unified.DateTypeRange({
                            startDate: item.date,
                            type: sap.ui.unified.CalendarDayType.Type01 
                        });
                        break;
                    case 'Weekly Off':
                        oDateTypeRange = new sap.ui.unified.DateTypeRange({
                            startDate: item.date,
                            type: sap.ui.unified.CalendarDayType.Type09 
                        });
                        break;
                    default:
                        break;
                }
                if (oDateTypeRange) {
                    oCal.addSpecialDate(oDateTypeRange);
                }
            });
        }
    });
});