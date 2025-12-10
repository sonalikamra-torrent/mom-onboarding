import { LightningElement, api, wire } from "lwc";
import { getRecord, getFieldValue } from "lightning/uiRecordApi";
import PLANNEDSTORYPOINTS_FIELD from "@salesforce/schema/Sprint__c.Planned_of_Story_Points__c";
import PLANNEDWORKITEMS_FIELD from "@salesforce/schema/Sprint__c.Planned_of_Work_Items__c";
import SPRINTDURATION_FIELD from "@salesforce/schema/Sprint__c.Sprint_Duration__c";
import getSprintList from '@salesforce/apex/lwcSprintPlanningDashboardController.getLastFiveCompletedSprints';

export default class LwcSprintDashboard extends LightningElement {

    labels = []
    storyPointsData = []
    averageData = []
    showChart = false

    @api recordId;

    @wire(getRecord, { recordId: "$recordId", fields: [PLANNEDSTORYPOINTS_FIELD, PLANNEDWORKITEMS_FIELD, SPRINTDURATION_FIELD] })
    sprint;

    @wire(getSprintList) completeSprints ({ error, data }) {
        if (data) {


            for ( var i = 0; i < data.length; i++ ) {
                this.labels.push(data[i].Name)
                this.storyPointsData.push(data[i].Completed_of_Story_Points__c)
                
            }

            let arr = this.storyPointsData;
            let average = arr.reduce((a, b) => a + b, 0) / arr.length;
            
            for ( var i = 0; i < data.length; i++ ) {
                this.averageData.push(Math.floor(average))       
            }
            
            console.log(JSON.stringify(this.labels))
            console.log(JSON.stringify(this.storyPointsData))
            console.log(JSON.stringify(this.averageData))

            this.showChart = true
            
            
        }
        else if (error) {
            console.log(error)
        }
    }

    
    
    get plannedStoryPoints() {
        console.log("CONSOLE LOG-->"+getFieldValue(this.sprint.data, PLANNEDSTORYPOINTS_FIELD))
        console.log("CONSOLE LOG--> "+ JSON.stringify(this.completeSprints.data));
        return getFieldValue(this.sprint.data, PLANNEDSTORYPOINTS_FIELD)
    }

    get plannedWorkItems() {
        return getFieldValue(this.sprint.data, PLANNEDWORKITEMS_FIELD)
    }

    get sprintDuration() {
        return getFieldValue(this.sprint.data, SPRINTDURATION_FIELD)
    }

    get chartLabels() {
        return this.labels
    }

    get chartData() {
        console.log(JSON.stringify(this.storyPointsData))
        return JSON.stringify(this.storyPointsData)
    }

    get storyPointAverage() {
        if (this.storyPointsData.length != 0) {
            let arr = this.storyPointsData;
            let average = arr.reduce((a, b) => a + b, 0) / arr.length;
            return Math.floor(average);
            console.log(average);
        }
        else {
            return 'N/A'
        }
        
    }

    get storyPointAverageArray() {
        return JSON.stringify(this.averageData)
        console.log(averageData);
    }

    get numOfSprints() {
        return "Average Points Completed Last "+this.labels.length.toString()+" Sprint(s)"
    }

}