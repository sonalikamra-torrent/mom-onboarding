import { LightningElement, api, wire } from "lwc";
import { getRecord, getFieldValue } from "lightning/uiRecordApi";
import { getRelatedListRecords } from 'lightning/uiRelatedListApi';
import DAYSLEFT_FIELD from "@salesforce/schema/Sprint__c.Days_Left_In_Sprint__c";
import ELAPSEDTIME_FIELD from "@salesforce/schema/Sprint__c.Sprint_Time_Elapsed__c";
import WORKCOMPLETE_FIELD from "@salesforce/schema/Sprint__c.Work_Complete__c";
import PLANNEDSTORYPOINTS_FIELD from "@salesforce/schema/Sprint__c.Planned_of_Story_Points__c";
import COMPLETEDSTORYPOINTS_FIELD from "@salesforce/schema/Sprint__c.Completed_of_Story_Points__c";
import COMPLETEDWORKITEMS_FIELD from "@salesforce/schema/Sprint__c.Completed_of_Work_Items__c";
import PLANNEDWORKITEMS_FIELD from "@salesforce/schema/Sprint__c.Planned_of_Work_Items__c";
import TODOWORKITEMS_FIELD from "@salesforce/schema/Sprint__c.To_Do_of_Work_Items__c";
import SPRINTSTARTDATE_FIELD from "@salesforce/schema/Sprint__c.Start_Date__c";
import SPRINTENDDATE_FIELD from "@salesforce/schema/Sprint__c.End_Date__c";
import SPRINTDURATION_FIELD from "@salesforce/schema/Sprint__c.Sprint_Duration__c";

export default class LwcSprintDashboard extends LightningElement {
    @api recordId;

    showChart = false

    sprintHistoryData;

    @wire(getRecord, { recordId: "$recordId", fields: 
      [DAYSLEFT_FIELD, ELAPSEDTIME_FIELD, WORKCOMPLETE_FIELD, PLANNEDSTORYPOINTS_FIELD, COMPLETEDSTORYPOINTS_FIELD, 
      COMPLETEDWORKITEMS_FIELD, PLANNEDWORKITEMS_FIELD, TODOWORKITEMS_FIELD, SPRINTSTARTDATE_FIELD, SPRINTENDDATE_FIELD, SPRINTDURATION_FIELD] })
    sprint;

    @wire(getRelatedListRecords, {
      parentRecordId: '$recordId',
      relatedListId: 'Histories',
      fields: ['Sprint__History.CreatedDate', 'Sprint__History.OldValue', 'Sprint__History.NewValue', 'Sprint__History.Field'],
      where: '{ Field : { eq: "Completed_of_Story_Points__c" } }'
      })
      sprintHistoryData ({ error, data }) {
        if (data) {
            console.log("Found data")
            this.sprintHistoryData = data
            this.showChart = true
            
        }
        else if (error) {
            console.log(error)
        }
    }

    get daysLeft() {
      return getFieldValue(this.sprint.data, DAYSLEFT_FIELD)
    }

    get elapsedTime() {
        return getFieldValue(this.sprint.data, ELAPSEDTIME_FIELD)
      }
    
      get workComplete() {
        return getFieldValue(this.sprint.data, WORKCOMPLETE_FIELD)
      }

      get plannedStoryPoints() {
        return getFieldValue(this.sprint.data, PLANNEDSTORYPOINTS_FIELD)
      }

      get completedStoryPoints() {
        return getFieldValue(this.sprint.data, COMPLETEDSTORYPOINTS_FIELD)
      }

      get remainingStoryPoints() {
        return (getFieldValue(this.sprint.data, PLANNEDSTORYPOINTS_FIELD) - getFieldValue(this.sprint.data, COMPLETEDSTORYPOINTS_FIELD))
      }

      get completedWorkItems() {
        return getFieldValue(this.sprint.data, COMPLETEDWORKITEMS_FIELD)
      }

      get donutChartData() {
        var donutChatData = []
        donutChatData.push(getFieldValue(this.sprint.data, TODOWORKITEMS_FIELD));
        donutChatData.push(getFieldValue(this.sprint.data, PLANNEDWORKITEMS_FIELD) - getFieldValue(this.sprint.data, TODOWORKITEMS_FIELD) - getFieldValue(this.sprint.data, COMPLETEDWORKITEMS_FIELD));
        donutChatData.push(getFieldValue(this.sprint.data, COMPLETEDWORKITEMS_FIELD))
        return JSON.stringify(donutChatData)
      }

      get plannedWorkItems() {
        return getFieldValue(this.sprint.data, PLANNEDWORKITEMS_FIELD)
      }

      get toDoWorkItems() {
        return getFieldValue(this.sprint.data, TODOWORKITEMS_FIELD)
      }

      get inprogressWorkItems() {
        return getFieldValue(this.sprint.data, PLANNEDWORKITEMS_FIELD) - getFieldValue(this.sprint.data, TODOWORKITEMS_FIELD) - getFieldValue(this.sprint.data, COMPLETEDWORKITEMS_FIELD)
      }

      get burnDownLabels() {
        
        let burnDownLabels = [];
        //let date = new Date(getFieldValue(this.sprint.data, SPRINTSTARTDATE_FIELD))
        //console.log(date.toString())

        for ( var i = 1; i <= (getFieldValue(this.sprint.data, SPRINTDURATION_FIELD)+1); i++ ) {
          let date = new Date(getFieldValue(this.sprint.data, SPRINTSTARTDATE_FIELD))
          date.setDate(date.getDate() +i)
          //console.log(date.toLocaleDateString('en-us', { month:"short", day: 'numeric'}))

          burnDownLabels.push(date.toLocaleDateString('en-us', { month:"short", day: 'numeric'}))
          
        }
        //console.log(JSON.stringify(burnDownLabels))
        return burnDownLabels
      }

      get averageBurnDownData() {

        let averageBurnDownData = [];
        let averageDecrement = (getFieldValue(this.sprint.data, PLANNEDSTORYPOINTS_FIELD)/getFieldValue(this.sprint.data, SPRINTDURATION_FIELD))
        //console.log(averageDecrement)

        for ( var i = 0; i <= (getFieldValue(this.sprint.data, SPRINTDURATION_FIELD)); i++ ) {
          let burnDown = getFieldValue(this.sprint.data, PLANNEDSTORYPOINTS_FIELD) - (averageDecrement*i)

          averageBurnDownData.push(burnDown)
        }
        //console.log(JSON.stringify(averageBurnDownData))
        //console.log(JSON.stringify(averageBurnDownData.length))
        return JSON.stringify(averageBurnDownData)
      }

      get remainingWorkData() {
        //console.log(JSON.stringify(this.sprintHistoryData.records))

        let fieldMap = new Map();

        this.sprintHistoryData.records.forEach(record => {
          let field = record.fields.Field.value; // Get the field value
          let createdDate = record.fields.CreatedDate.value; // Get the created date
          let key = new Date(record.fields.CreatedDate.value).toLocaleDateString('en-us', { month:"short", day: 'numeric'}) //Create the key
          console.log("THIS IS THEY KEY--> "+key)
          let newValue = record.fields.NewValue.value; // Get the new value

           // If the field is not in the map or the created date is more recent, update the map
           if (!fieldMap.has(key) || new Date(createdDate) > new Date(fieldMap.get(key).createdDate)) {
            fieldMap.set(key, { pointsCompleted: newValue });
          }
        });

        // Log the map for debugging
        //console.log(fieldMap);

        // Example of accessing the map values
        fieldMap.forEach((value, key) => {
          console.log(`Key: ${key}, Points Completed: ${value.pointsCompleted}`);
        });

        let burnDownData = [];
        //let date = new Date(getFieldValue(this.sprint.data, SPRINTSTARTDATE_FIELD))
        //console.log(date.toString())

        let startingBurnDown = getFieldValue(this.sprint.data, PLANNEDSTORYPOINTS_FIELD)
        let currentBurnDown = getFieldValue(this.sprint.data, PLANNEDSTORYPOINTS_FIELD)

        for ( var i = 1; i <= (getFieldValue(this.sprint.data, SPRINTDURATION_FIELD)+1); i++ ) {
          let date = new Date(getFieldValue(this.sprint.data, SPRINTSTARTDATE_FIELD))
          date.setDate(date.getDate() +i)
          //console.log(date.toLocaleDateString('en-us', { month:"short", day: 'numeric'}))

          let today = new Date()
          today.setDate(today.getDate() +1)
          //console.log(today)

          if (date <= today){
            if (fieldMap.has(date.toLocaleDateString('en-us', { month:"short", day: 'numeric'}))) {
              currentBurnDown = startingBurnDown - fieldMap.get(date.toLocaleDateString('en-us', { month:"short", day: 'numeric'})).pointsCompleted
              //console.log(currentBurnDown)
              burnDownData.push(currentBurnDown)
            } else {
              if (currentBurnDown < startingBurnDown) {
                burnDownData.push(currentBurnDown)
                //console.log(currentBurnDown)
              } else {
                burnDownData.push(startingBurnDown)
                //console.log(startingBurnDown)
              } 
              
            }
          }
          
        }
        console.log(JSON.stringify(burnDownData))


        return JSON.stringify(burnDownData)
      }


}